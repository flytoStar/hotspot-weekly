"""
热搜数据获取 — 基于 NewsNow API (https://newsnow.busiyi.world)
写入 SQLite 做历史存储。
"""

import logging
import re
import time

import requests

from db import init_db, save_platform_items

log = logging.getLogger("fetcher")

API_BASE = "https://newsnow.busiyi.world/api/s"

PLATFORMS = {
    "weibo": "微博",
    "zhihu": "知乎",
    "douyin": "抖音",
    "cls": "财联社",
}


def _extract_heat(pid: str, item: dict) -> int:
    """从各平台原始数据中提取热度值。"""
    extra = item.get("extra") or {}
    if pid == "zhihu":
        info = (extra.get("info") or "") \
            .replace(" 万热度", "0000") \
            .replace(" 亿热度", "00000000") \
            .replace(" 万", "0000") \
            .strip()
        try:
            return int(info) if info else 0
        except ValueError:
            return 0
    return 0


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
            log.warning("%s: unexpected format", pid)
            return None

        items = []
        for idx, item in enumerate(items_data):
            title = (item.get("title") or "").strip()
            if not title:
                continue
            items.append({
                "title": title,
                "heat": _extract_heat(pid, item) or max(0, 100 - idx * 3),  # fallback: rank-based
                "url": item.get("url", "") or "",
            })

        return items if items else None
    except Exception as e:
        log.warning("%s: %s", pid, e)
        return None


def fetch_all():
    """依次爬取所有平台，写入 SQLite。"""
    init_db()
    for pid, name in PLATFORMS.items():
        log.info("=== %s (%s) ===", name, pid)
        items = fetch_platform(pid)
        if items:
            save_platform_items(pid, items)
            log.info("  %s: %d items saved", pid, len(items))
        else:
            log.warning("  %s: no data", pid)
        time.sleep(0.5)


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(name)s] %(message)s")
    fetch_all()
