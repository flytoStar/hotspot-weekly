"""
周聚合 — 将爬取的历史数据聚类为事件，输出本周 TOP 10。
"""

import json
import logging
import time
from pathlib import Path

from db import init_db, merge_into_events, get_weekly_top, _week_key

log = logging.getLogger("aggregator")

DATA_DIR = Path(__file__).parent / "data"


def run_weekly_merge(year: int | None = None, week: int | None = None):
    """运行周事件聚类。"""
    init_db()
    y, w = (year, week) if year and week else _week_key()
    log.info("merging %d-W%d ...", y, w)
    merge_into_events(y, w)
    top = get_weekly_top(y, w, limit=10)
    log.info("-> %d events in top 10", len(top))

    # 保存聚合结果到 JSON（供前端直接读取）
    out = {
        "year": y,
        "week": w,
        "updated_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "events": [
            {
                "rank": i + 1,
                "title": ev["canonical_title"],
                "heat": ev["total_heat"],
                "mentions": ev["mention_count"],
                "platforms": ev["platforms"],
            }
            for i, ev in enumerate(top)
        ],
    }
    path = DATA_DIR / f"weekly_{y}_W{w:02d}.json"
    path.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    log.info("saved -> %s", path.name)
    return out


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(name)s] %(message)s")
    run_weekly_merge()
