#!/bin/bash
# crawl.sh — 定时爬虫入口
# 1. 抓取各平台热搜
# 2. 运行周聚合（输出 weekly_*.json）

cd "$(dirname "$0")" || exit 1
source venv/bin/activate

python3 fetcher.py
python3 aggregator.py
