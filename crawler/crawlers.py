"""
热搜爬虫 — 微博 / 知乎 / 抖音 / 财联社
每种平台提供 crawl() 函数返回 list[dict]。
"""

import logging
import re
import time

import requests

from config import HEADERS, save_result

log = logging.getLogger("crawlers")
session = requests.Session()
session.headers.update(HEADERS["Mozilla"])


# ─── 微博 ──────────────────────────────────────────────────────────────


def weibo_mobile() -> list[dict] | None:
    """微博 m 站 API（不需要登录）"""
    try:
        r = session.get(
            "https://m.weibo.cn/api/container/getIndex",
            params={"containerid": "106003", "type": "wb"},
            timeout=15,
        )
        if r.status_code != 200:
            return None
        data = r.json()
        for card in data.get("data", {}).get("cards", []):
            if card.get("cardType") == "11":
                items = []
                for h in card.get("cardGroup", []):
                    title = (h.get("desc") or "").strip()
                    if not title:
                        continue
                    items.append({
                        "title": title,
                        "heat": h.get("descExtra", 0) or h.get("raw_hot", 0),
                        "url": f"https://s.weibo.com/weibo?q=%23{title}%23",
                    })
                return items
    except Exception as e:
        log.warning("weibo mobile: %s", e)


def weibo_crawl() -> list[dict] | None:
    return weibo_mobile()


# ─── 知乎 ──────────────────────────────────────────────────────────────


def zhihu_page() -> list[dict] | None:
    """解析知乎热榜页面"""
    try:
        r = session.get(
            "https://www.zhihu.com/api/v3/feed/topstory/hot-lists/total?limit=50",
            headers={
                **HEADERS["Mozilla"],
                "Referer": "https://www.zhihu.com/hot",
            },
            timeout=15,
        )
        if r.status_code != 200:
            return None
        data = r.json()
        items = []
        for h in data.get("data", []):
            target = h.get("target", {})
            title = (
                target.get("title")
                or target.get("titleArea", {}).get("text")
                or ""
            )
            if not title:
                continue
            items.append({
                "title": title.strip(),
                "heat": h.get("detail_text", "").replace(" 万", "0000").replace(" 亿", "00000000") or 0,
                "url": target.get("url", f"https://www.zhihu.com/question/{target.get('id', '')}"),
            })
        return items
    except Exception as e:
        log.warning("zhihu: %s", e)


def zhihu_crawl() -> list[dict] | None:
    return zhihu_page()


# ─── 抖音 ──────────────────────────────────────────────────────────────


def douyin_api() -> list[dict] | None:
    """抖音热榜（接口有签名校验，通过 web 端间接获取）"""
    try:
        # 通过 douyin.com 的热榜页面抓取
        r = session.get(
            "https://www.douyin.com/aweme/v1/web/hot/search/list/",
            params={"device_platform": "webapp", "aid": "6383"},
            headers={**HEADERS["Mozilla"], "Referer": "https://www.douyin.com/"},
            timeout=15,
        )
        if r.status_code != 200:
            return None
        data = r.json()
        items = []
        for h in data.get("data", {}).get("word_list", []):
            word = h.get("word") or ""
            if not word:
                continue
            items.append({
                "title": word.strip(),
                "heat": h.get("hot_value", 0),
                "url": f"https://www.douyin.com/search/{word}",
            })
        return items
    except Exception as e:
        log.warning("douyin: %s", e)


def douyin_crawl() -> list[dict] | None:
    return douyin_api()


# ─── 百度 ──────────────────────────────────────────────────────────────


def baidu_page() -> list[dict] | None:
    """解析百度热搜榜"""
    from bs4 import BeautifulSoup

    try:
        r = session.get(
            "https://top.baidu.com/board?tab=realtime",
            headers=HEADERS["Mozilla"],
            timeout=15,
        )
        if r.status_code != 200:
            return None

        soup = BeautifulSoup(r.text, "lxml")
        items = []

        # Find all title elements
        titles = soup.find_all("a", class_=re.compile(r"title_"))
        descs = soup.find_all("div", class_=re.compile(r"hot-desc_"))
        heats = soup.find_all("div", class_=re.compile(r"hot-index_"))

        for i, title_tag in enumerate(titles):
            title = title_tag.get_text(strip=True)
            if not title or len(title) < 4:
                continue
            heat = heats[i].get_text(strip=True) if i < len(heats) else "0"
            desc = descs[i].get_text(strip=True) if i < len(descs) else ""

            try:
                heat_val = int(heat.replace(",", "").replace("万", "0000"))
            except ValueError:
                heat_val = 0

            items.append({
                "title": title,
                "heat": heat_val,
                "desc": desc,
                "url": f"https://www.baidu.com/s?wd={title}",
            })

        return items[:30] if items else None
    except Exception as e:
        log.warning("baidu: %s", e)


def baidu_crawl() -> list[dict] | None:
    return baidu_page()


# ─── 统一入口 ──────────────────────────────────────────────────────────

PLATFORMS = {
    "weibo": weibo_crawl,
    "zhihu": zhihu_crawl,
    "douyin": douyin_crawl,
    "baidu": baidu_crawl,
}


def crawl_all() -> dict[str, list[dict]]:
    """爬取所有平台，返回 {platform: items} 映射。"""
    result = {}
    for name, fn in PLATFORMS.items():
        log.info("=== %s ===", name)
        try:
            items = fn() or []
            if items:
                save_result(name, items)
            else:
                log.warning("%s: 无数据", name)
            result[name] = items
        except Exception as e:
            log.error("%s: %s", name, e)
            result[name] = []
        time.sleep(1)
    return result


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(name)s] %(message)s")
    crawl_all()
