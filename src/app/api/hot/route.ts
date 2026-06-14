import { NextResponse } from "next/server"
import fs from "fs"
import path from "path"

const DATA_DIR = path.join(process.cwd(), "crawler", "data")

interface NewsItem {
  title: string
  heat: number
  url: string
}

interface CrawlResult {
  platform: string
  crawled_at: string
  count: number
  items: NewsItem[]
}

function loadLatest(platform: string): NewsItem[] {
  try {
    const files = fs
      .readdirSync(DATA_DIR)
      .filter((f) => f.startsWith(`${platform}_`) && f.endsWith(".json"))
      .sort()
      .reverse()

    if (files.length === 0) return []

    const data: CrawlResult = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, files[0]), "utf-8")
    )
    return data.items || []
  } catch {
    return []
  }
}

export async function GET() {
  const platforms = ["weibo", "zhihu", "douyin", "cls"]
  const result: Record<string, NewsItem[]> = {}

  for (const pid of platforms) {
    result[pid] = loadLatest(pid)
  }

  return NextResponse.json({
    ok: true,
    crawled_at: new Date().toISOString(),
    data: result,
  })
}
