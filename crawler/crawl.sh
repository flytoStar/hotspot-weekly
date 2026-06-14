#!/bin/bash
# crawl.sh — 定时爬虫入口
# 激活虚拟环境并运行 fetcher.py

cd "$(dirname "$0")" || exit 1
source venv/bin/activate
python3 fetcher.py
