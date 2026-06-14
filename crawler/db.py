"""
SQLite 存储层 — 热搜数据持久化 + 周聚合
"""

import logging
import re
import sqlite3
import time
from contextlib import contextmanager
from pathlib import Path

log = logging.getLogger("db")

DB_PATH = Path(__file__).parent / "data" / "hotspot.db"


@contextmanager
def get_conn():
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db():
    """建表（幂等）。"""
    with get_conn() as conn:
        conn.executescript("""
            CREATE TABLE IF NOT EXISTS crawl_runs (
                id          INTEGER PRIMARY KEY AUTOINCREMENT,
                platform    TEXT    NOT NULL,
                crawled_at  REAL    NOT NULL  -- unix timestamp
            );

            CREATE TABLE IF NOT EXISTS raw_items (
                id              INTEGER PRIMARY KEY AUTOINCREMENT,
                crawl_run_id    INTEGER NOT NULL REFERENCES crawl_runs(id),
                platform        TEXT    NOT NULL,
                title           TEXT    NOT NULL,
                heat            INTEGER DEFAULT 0,
                url             TEXT    DEFAULT ''
            );

            CREATE INDEX IF NOT EXISTS idx_raw_platform_time
                ON raw_items(crawl_run_id);

            CREATE TABLE IF NOT EXISTS events (
                id              INTEGER PRIMARY KEY AUTOINCREMENT,
                canonical_title TEXT    NOT NULL,
                week_number     INTEGER NOT NULL,
                year            INTEGER NOT NULL,
                first_seen      REAL    NOT NULL,
                last_seen       REAL    NOT NULL,
                total_heat      INTEGER DEFAULT 0,
                mention_count   INTEGER DEFAULT 0,
                platforms       TEXT    DEFAULT '{}'
            );

            CREATE INDEX IF NOT EXISTS idx_events_week
                ON events(year, week_number);

            CREATE TABLE IF NOT EXISTS event_items (
                event_id    INTEGER NOT NULL REFERENCES events(id),
                raw_item_id INTEGER NOT NULL REFERENCES raw_items(id),
                PRIMARY KEY (event_id, raw_item_id)
            );
        """)


def save_platform_items(platform: str, items: list[dict]) -> int:
    """保存一次爬取结果，返回插入的条数。"""
    now = time.time()
    with get_conn() as conn:
        cur = conn.execute(
            "INSERT INTO crawl_runs (platform, crawled_at) VALUES (?, ?)",
            (platform, now),
        )
        run_id = cur.lastrowid

        rows = [
            (run_id, platform, item["title"], item.get("heat", 0), item.get("url", ""))
            for item in items
        ]
        conn.executemany(
            "INSERT INTO raw_items (crawl_run_id, platform, title, heat, url) VALUES (?, ?, ?, ?, ?)",
            rows,
        )
    log.info("db: %s -> %d items (run #%d)", platform, len(items), run_id)
    return len(items)


def _normalize(title: str) -> str:
    """标题归一化：去标点、去知乎前缀、统一空格。"""
    t = title.lower()
    t = re.sub(r"如何评价.*?", "", t)
    t = re.sub(r"[^\w一-鿿]+", " ", t)
    return t.strip()


def _week_key(ts: float | None = None) -> tuple[int, int]:
    """返回 (year, week_number)。"""
    t = time.localtime(ts or time.time())
    return t.tm_year, int(time.strftime("%W", t))


# 中文停用词（标题中无意义的通用词）
_STOP_WORDS = {
    "如何", "评价", "什么", "怎么", "为什么", "哪个", "还是", "可以",
    "没有", "不是", "就是", "这个", "那个", "一个", "我们", "他们",
    "你们", "自己", "因为", "所以", "如果", "但是", "已经", "之后",
    "还有", "关于", "对于", "看到", "知道", "觉得", "感觉", "来说",
    "今年", "昨日", "今天", "明天", "最新", "全新", "正式", "公布",
    "发布", "出现", "成为", "进入", "开始", "宣布",
}


def _title_similar(a: str, b: str) -> float:
    """基于关键实体词的标题相似度（对跨平台变体鲁棒）。"""
    def key_tokens(s):
        tokens = set(re.findall(r"[一-鿿]{2,5}|[a-z0-9]+", s.lower()))
        return tokens - _STOP_WORDS
    wa, wb = key_tokens(a), key_tokens(b)
    if not wa or not wb:
        return 0.0
    overlap = len(wa & wb)
    smaller = min(len(wa), len(wb))
    return overlap / smaller if smaller > 0 else 0.0


def merge_into_events(year: int, week: int, threshold: float = 0.3):
    """将指定周的 raw_items 聚类为 events（幂等：先清空当周 events 再跑）。"""
    week_start = _week_start(year, week)
    week_end = week_start + 7 * 86400

    with get_conn() as conn:
        # 清空当周已有 events
        conn.execute("DELETE FROM events WHERE year=? AND week_number=?", (year, week))
        conn.execute("""
            DELETE FROM event_items WHERE event_id NOT IN
                (SELECT id FROM events)
        """)

        # 获取当周所有 raw items，按 platform 顺序排列
        rows = conn.execute("""
            SELECT ri.id, ri.title, ri.heat, ri.platform
            FROM raw_items ri
            JOIN crawl_runs cr ON ri.crawl_run_id = cr.id
            WHERE cr.crawled_at >= ? AND cr.crawled_at < ?
            ORDER BY ri.platform, ri.id
        """, (week_start, week_end)).fetchall()

        if not rows:
            log.info("merge: no raw items for %d-W%d", year, week)
            return

        # 按平台归一化热度到 0-100
        by_platform: dict[str, list[tuple[int, int]]] = {}
        for row in rows:
            by_platform.setdefault(row["platform"], []).append((row["id"], row["heat"]))

        platform_max: dict[str, int] = {}
        for p, items in by_platform.items():
            mx = max(h for _, h in items)
            platform_max[p] = mx if mx > 0 else 1

        # 归一化后的数据：(id, title, heat_0_100, platform)
        normalized = []
        for row in rows:
            norm_heat = round(row["heat"] / platform_max[row["platform"]] * 100)
            normalized.append((row["id"], row["title"], norm_heat, row["platform"]))

        # 简单聚类：逐条对比已有 events
        events: list[dict] = []

        for row_id, title, norm_heat, platform in normalized:
            norm = _normalize(title)
            best_idx = -1
            best_score = 0.0

            for ei, ev in enumerate(events):
                score = _title_similar(norm, _normalize(ev["title"]))
                if score > best_score:
                    best_score = score
                    best_idx = ei

            if best_score >= threshold:
                ev = events[best_idx]
                ev["item_ids"].append(row_id)
                ev["heats"].append(norm_heat)
                plats = ev["platforms"]
                plats[platform] = plats.get(platform, 0) + 1
                if len(title) > len(ev["title"]):
                    ev["title"] = title
            else:
                events.append({
                    "title": title,
                    "item_ids": [row_id],
                    "heats": [norm_heat],
                    "platforms": {platform: 1},
                })

        # 写入 events 表
        now = time.time()
        for ev in events:
            total_heat = sum(ev["heats"]) + len(ev["item_ids"])  # bonus per mention
            mention_count = len(ev["item_ids"])
            platforms_json = str(ev["platforms"])
            cur = conn.execute("""
                INSERT INTO events
                    (canonical_title, week_number, year, first_seen, last_seen,
                     total_heat, mention_count, platforms)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                ev["title"][:200], week, year, now, now,
                total_heat, mention_count, platforms_json,
            ))
            event_id = cur.lastrowid

            conn.executemany(
                "INSERT OR IGNORE INTO event_items (event_id, raw_item_id) VALUES (?, ?)",
                [(event_id, iid) for iid in ev["item_ids"]],
            )

        log.info("merge: %d raw items -> %d events for %d-W%d",
                  len(rows), len(events), year, week)


def _week_start(year: int, week: int) -> float:
    """计算指定周的开始时间戳。"""
    t = time.strptime(f"{year}-W{week:02d}-1", "%Y-W%W-%w")
    return time.mktime(t)


def get_weekly_top(year: int, week: int, limit: int = 10) -> list[dict]:
    """获取某周热度最高的 N 个事件。"""
    with get_conn() as conn:
        rows = conn.execute("""
            SELECT canonical_title, total_heat, mention_count, platforms
            FROM events
            WHERE year = ? AND week_number = ?
            ORDER BY total_heat DESC
            LIMIT ?
        """, (year, week, limit)).fetchall()
    return [dict(r) for r in rows]


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(name)s] %(message)s")
    init_db()
    print("DB initialized at:", DB_PATH)
