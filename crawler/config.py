"""Crawler configuration and shared utilities."""

import json
import logging
import os
from datetime import datetime, timezone
from pathlib import Path

# --- Paths ---
DATA_DIR = Path(__file__).parent / "data"
DATA_DIR.mkdir(exist_ok=True)

# --- Logging ---
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(name)s] %(levelname)s: %(message)s",
)


def save_result(platform: str, items: list[dict]) -> str:
    """Save crawled items to a JSON file with timestamp.

    Returns the file path.
    """
    now = datetime.now(timezone.utc)
    filename = f"{platform}_{now.strftime('%Y%m%d_%H%M%S')}.json"
    path = DATA_DIR / filename

    payload = {
        "platform": platform,
        "crawled_at": now.isoformat(),
        "count": len(items),
        "items": items,
    }
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2))
    logging.getLogger("save").info("%s -> %s (%d items)", platform, path, len(items))
    return str(path)


def load_latest(platform: str) -> list[dict] | None:
    """Load the most recent crawl result for a platform."""
    files = sorted(DATA_DIR.glob(f"{platform}_*.json"), reverse=True)
    if not files:
        return None
    payload = json.loads(files[0].read_text())
    return payload["items"]


HEADERS = {
    "Mozilla": {
        "User-Agent": (
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
            "AppleWebKit/537.36 (KHTML, like Gecko) "
            "Chrome/120.0.0.0 Safari/537.36"
        ),
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
    },
    "Mobile": {
        "User-Agent": (
            "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) "
            "AppleWebKit/605.1.15 (KHTML, like Gecko) "
            "Version/16.0 Mobile/15E148 Safari/604.1"
        ),
        "Accept": "application/json, text/plain, */*",
        "Accept-Language": "zh-CN,zh;q=0.9",
    },
}
