"use client"

import { useEffect, useMemo, useState } from "react"
import YearSlider from "@/components/YearSlider"

const TABS = [
  { key: "weekly", label: "每周要闻" },
  { key: "yearly", label: "年度大事" },
] as const

type TabKey = (typeof TABS)[number]["key"]

interface WeeklyEvent {
  rank: number
  title: string
  heat: number
  mentions: number
  platforms: string
}

interface WeeklyData {
  year: number
  week: number
  updated_at: string
  events: WeeklyEvent[]
}

interface RawItem {
  title: string
  heat: number
  url: string
}

function SearchIcon() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 14 14" fill="none" aria-hidden>
      <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M9.5 9.5L13 13" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  )
}

function parsePlatforms(s: string): string[] {
  try {
    return Object.keys(JSON.parse(s.replace(/'/g, '"')))
  } catch {
    return []
  }
}

const platformColors: Record<string, string> = {
  weibo: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
  zhihu: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
  douyin: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
  cls: "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400",
}

const platformLabels: Record<string, string> = {
  weibo: "微博", zhihu: "知乎", douyin: "抖音", cls: "财联社",
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabKey>("weekly")
  const [selectedYear, setSelectedYear] = useState(2026)
  const [search, setSearch] = useState("")
  const [weekly, setWeekly] = useState<WeeklyData | null>(null)
  const [raw, setRaw] = useState<Record<string, RawItem[]>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetch("/api/hot")
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) {
          setWeekly(d.weekly)
          setRaw(d.raw || {})
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const years = [2026, 2025]
  const isSearching = search.trim().length > 0

  // Filtered events
  const filteredEvents = useMemo(() => {
    if (!weekly) return []
    if (!isSearching) return weekly.events
    const tokens = search.trim().toLowerCase().split(/\s+/)
    return weekly.events.filter((ev) =>
      tokens.some((tok) => ev.title.toLowerCase().includes(tok))
    )
  }, [weekly, search, isSearching])

  // Build a WeekData-like structure from the API response
  const weekData = weekly
    ? {
        weekNumber: weekly.week,
        year: weekly.year,
        dateRange: "", // will be calculated
        events: filteredEvents,
      }
    : null

  if (weekData) {
    // Calculate date range from week number
    const janFirst = new Date(weekData.year, 0, 1)
    const startDate = new Date(janFirst.getTime() + (weekData.weekNumber - 1) * 7 * 86400000)
    const endDate = new Date(startDate.getTime() + 6 * 86400000)
    weekData.dateRange = `${startDate.getMonth() + 1}/${startDate.getDate()} - ${endDate.getMonth() + 1}/${endDate.getDate()}`
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-zinc-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-950/70 backdrop-blur-lg">
        <div className="max-w-5xl mx-auto px-4 py-5 flex items-center justify-center">
          <svg width="200" height="30" viewBox="0 0 200 30" fill="none" aria-hidden className="block">
            <text x="18" y="23" fontSize="23" fontWeight="500" fontFamily="'KaiTi', 'STKaiti', 'AR PL UKai CN', 'Kai', serif" fill="currentColor" className="text-sky-700 dark:text-sky-400" opacity="0.9">网</text>
            <text x="65" y="23" fontSize="23" fontWeight="500" fontFamily="'KaiTi', 'STKaiti', 'AR PL UKai CN', 'Kai', serif" fill="currentColor" className="text-sky-700 dark:text-sky-400" opacity="0.85">络</text>
            <text x="112" y="23" fontSize="23" fontWeight="500" fontFamily="'KaiTi', 'STKaiti', 'AR PL UKai CN', 'Kai', serif" fill="currentColor" className="text-sky-700 dark:text-sky-400" opacity="0.85">记</text>
            <text x="159" y="23" fontSize="23" fontWeight="500" fontFamily="'KaiTi', 'STKaiti', 'AR PL UKai CN', 'Kai', serif" fill="currentColor" className="text-sky-700 dark:text-sky-400" opacity="0.9">忆</text>
          </svg>
        </div>

        {/* Second row */}
        <div className="max-w-5xl mx-auto px-4 pb-0">
          <div className="flex items-center gap-4 -mb-px">
            <nav className="flex gap-5 pb-2">
              {TABS.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`
                    pb-2 text-sm font-medium transition-colors relative
                    ${activeTab === tab.key
                      ? "text-zinc-900 dark:text-zinc-100"
                      : "text-zinc-400 dark:text-zinc-600 hover:text-zinc-600 dark:hover:text-zinc-400"
                    }
                  `}
                >
                  {tab.label}
                  {activeTab === tab.key && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-zinc-900 dark:bg-zinc-100 rounded-full" />
                  )}
                </button>
              ))}
            </nav>

            <div className="flex-1 flex justify-center pb-2">
              <div className="relative w-48 md:w-56">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-600 pointer-events-none">
                  <SearchIcon />
                </span>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="检索事件…"
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-zinc-400 dark:focus:ring-zinc-500 transition-all"
                />
              </div>
            </div>

            <div className="pb-2">
              <YearSlider years={years} selected={selectedYear} onChange={setSelectedYear} />
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-5xl mx-auto px-4 py-6">
        {loading && (
          <p className="text-center text-zinc-400 dark:text-zinc-600 py-12 text-sm">加载中…</p>
        )}

        {!loading && activeTab === "weekly" && weekData && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredEvents.length === 0 && (
              <p className="col-span-full text-center text-zinc-400 dark:text-zinc-600 py-12 text-sm">
                {isSearching ? "没有匹配的事件" : "暂无数据"}
              </p>
            )}

            {/* Main week card with all events */}
            <div className="md:col-span-2 rounded-2xl border border-zinc-200 dark:border-zinc-700/50 bg-white dark:bg-zinc-900/80 backdrop-blur-sm p-5 shadow-sm">
              <div className="mb-4 pb-3 border-b border-zinc-100 dark:border-zinc-800">
                <span className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                  W{weekData.weekNumber}
                </span>
                <h2 className="text-base font-bold text-zinc-800 dark:text-zinc-100 mt-0.5">
                  {weekData.dateRange}
                </h2>
              </div>

              <div className="space-y-1">
                {filteredEvents.map((ev) => (
                  <div
                    key={ev.rank}
                    className="flex items-start gap-4 py-2.5 border-b border-zinc-50 dark:border-zinc-800/50 last:border-0"
                  >
                    <span className={`
                      shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold mt-0.5
                      ${ev.rank <= 3
                        ? "bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400"
                        : "bg-zinc-50 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500"
                      }
                    `}>
                      {ev.rank}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300 leading-snug line-clamp-2">
                        {ev.title}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs font-mono text-amber-600 dark:text-amber-400">{ev.heat}</span>
                        {parsePlatforms(ev.platforms).map((p) => (
                          <span
                            key={p}
                            className={`px-1.5 py-0.5 text-[10px] rounded ${platformColors[p] || "bg-zinc-100 text-zinc-500"}`}
                          >
                            {platformLabels[p] || p}
                          </span>
                        ))}
                        <span className="text-[10px] text-zinc-400 dark:text-zinc-600">{ev.mentions}条来源</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {!loading && activeTab === "weekly" && !weekData && (
          <p className="text-center text-zinc-400 dark:text-zinc-600 py-12 text-sm">
            暂无数据，等待爬虫首次运行…
          </p>
        )}

        {activeTab === "yearly" && (
          <div className="max-w-3xl mx-auto">
            <p className="text-center text-zinc-400 dark:text-zinc-600 py-12 text-sm">
              年度数据将在年末生成
            </p>
          </div>
        )}
      </main>

      <footer className="max-w-5xl mx-auto px-4 py-6 text-center text-xs text-zinc-400 dark:text-zinc-600">
        网络记忆 · 聚合全网热点 · 仅供个人参考
      </footer>
    </div>
  )
}
