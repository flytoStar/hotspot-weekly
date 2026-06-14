import { NextResponse } from "next/server"
import fs from "fs"
import path from "path"

const DATA_DIR = path.join(process.cwd(), "crawler", "data")

export async function GET() {
  // 1. Load weekly aggregated data
  let weekly = null
  try {
    const files = fs
      .readdirSync(DATA_DIR)
      .filter((f) => f.startsWith("weekly_") && f.endsWith(".json"))
      .sort()
      .reverse()

    if (files.length > 0) {
      weekly = JSON.parse(
        fs.readFileSync(path.join(DATA_DIR, files[0]), "utf-8")
      )
    }
  } catch {
    // ignore
  }

  // 2. Load latest raw data per platform (fallback)
  const platforms = ["weibo", "zhihu", "douyin", "cls"]
  const raw: Record<string, unknown[]> = {}

  for (const pid of platforms) {
    try {
      const files = fs
        .readdirSync(DATA_DIR)
        .filter((f) => f.startsWith(`${pid}_`) && f.endsWith(".json"))
        .sort()
        .reverse()

      if (files.length > 0) {
        const data = JSON.parse(
          fs.readFileSync(path.join(DATA_DIR, files[0]), "utf-8")
        )
        raw[pid] = data.items || []
      } else {
        raw[pid] = []
      }
    } catch {
      raw[pid] = []
    }
  }

  return NextResponse.json({
    ok: true,
    weekly,   // weekly aggregated top 10
    raw,      // latest snapshot per platform
  })
}
