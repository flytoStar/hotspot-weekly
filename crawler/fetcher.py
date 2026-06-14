"""
热搜数据获取 — 基于 NewsNow API (https://newsnow.busiyi.world)
统一接口，无需处理反爬。
"""

import json
import logging
import time
from pathlib import Path

import requests

log = logging.getLogger("fetcher")

DATA_DIR = Path(__file__).parent / "data"
DATA_DIR.mkdir(exist_ok=True)

API_BASE = "https://newsnow.busiyi.world/api/s"

PLATFORMS = {
    "weibo": "微博",
    "zhihu": "知乎",
    "douyin": "抖音",
    "cls": "财联社",
}


def fetch_platform(pid: str) -> list[dict] | None:
    """从 NewsNow API 获取单个平台热搜数据。"""
    try:
        r = requests.get(
            f"{API_BASE}?id={pid}&latest",
            headers={
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                "Accept": "application/json",
            },
            timeout=15,
        )
        if r.status_code != 200 or not r.text.strip():
            log.warning("%s: HTTP %d or empty", pid, r.status_code)
            return None

        data = r.json()
        items_data = data if isinstance(data, list) else data.get("items", [])

        if not isinstance(items_data, list):
            log.warning("%s: unexpected response format", pid)
            return None

        items = []
        for item in items_data:
            title = (item.get("title") or "").strip()
            if not title:
                continue

            # Extract heat from platform-specific fields
            heat = 0
            extra = item.get("extra") or {}
            if pid == "zhihu":
                info = (extra.get("info") or "").replace(" 万热度", "0000").replace(" 亿热度", "00000000").replace(" 万", "0000")
                try:
                    heat = int(info) if info else 0
                except ValueError:
                    heat = 0
            elif pid in ("weibo", "douyin"):
                # No heat in raw data; use rank-based score later
                heat = 0

            items.append({
                "title": title,
                "heat": heat,
                "url": item.get("url", "") or "",
            })

        return items if items else None
    except Exception as e:
        log.warning("%s: %s", pid, e)
        return None


def fetch_all() -> dict[str, list[dict]]:
    """获取所有平台数据。"""
    result = {}
    for pid, name in PLATFORMS.items():
        log.info("=== %s (%s) ===", name, pid)
        items = fetch_platform(pid)
        if items:
            now = time.strftime("%Y%m%d_%H%M%S", time.gmtime())
            path = DATA_DIR / f"{pid}_{now}.json"
            payload = {
                "platform": pid,
                "crawled_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                "count": len(items),
                "items": items,
            }
            path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
            log.info("  saved %d items -> %s", len(items), path.name)
            result[pid] = items
        else:
            log.warning("  no data")
            result[pid] = []
        time.sleep(0.5)
    return result


def load_latest(pid: str) -> list[dict]:
    """加载某个平台最新的爬取结果。"""
    files = sorted(DATA_DIR.glob(f"{pid}_*.json"), reverse=True)
    if not files:
        return []
    return json.loads(files[0].read_text(encoding="utf-8")).get("items", [])


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(name)s] %(message)s")
    fetch_all()
