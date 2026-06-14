"use client"

import { useEffect, useMemo, useState } from "react"
import { yearlyData, type WeekData, type EventThread } from "@/data/mock"
import YearSlider from "@/components/YearSlider"
import WeekCard from "@/components/WeekCard"
import YearlyCard from "@/components/YearlyCard"

const TABS = [
  { key: "weekly", label: "每周要闻" },
  { key: "yearly", label: "年度大事" },
] as const

type TabKey = (typeof TABS)[number]["key"]

function SearchIcon() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 14 14" fill="none" aria-hidden>
      <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M9.5 9.5L13 13" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  )
}

type FilteredWeeks = {
  week: WeekData
  threads: EventThread[]
}[]

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabKey>("weekly")
  const [selectedYear, setSelectedYear] = useState(2026)
  const [hoveredWeek, setHoveredWeek] = useState<number | null>(null)
  const [search, setSearch] = useState("")
  const [apiData, setApiData] = useState<{
    weeks: WeekData[]
    yearly: typeof yearlyData
  } | null>(null)

  // Fetch real data from API, transform to match component props
  useEffect(() => {
    fetch("/api/hot")
      .then((r) => r.json())
      .then((d) => {
        if (!d.ok) return
        const weeks: WeekData[] = []
        if (d.weekly) {
          const start = new Date(2026, 0, 1 + (d.weekly.week - 1) * 7)
          const end = new Date(start.getTime() + 6 * 86400000)
          weeks.push({
            weekNumber: d.weekly.week,
            year: d.weekly.year,
            dateRange: `${start.getMonth() + 1}/${start.getDate()} - ${end.getMonth() + 1}/${end.getDate()}`,
            threads: d.weekly.events.map((ev: Record<string, unknown>) => ({
              id: `ev-${ev.rank}`,
              title: ev.title as string,
              heat: ev.heat as number,
              events: [{ date: "", summary: ev.title as string }],
            })),
          })
        }
        setApiData({ weeks, yearly: yearlyData })
      })
      .catch(() => {})
  }, [])

  const weeks = apiData?.weeks ?? []
  const currentWeekNum = weeks[0]?.weekNumber ?? null
  const years = yearlyData.map((y) => y.year)
  const currentYearly = yearlyData.find((y) => y.year === selectedYear)
  const isSearching = search.trim().length > 0

  // Token-based search: split by whitespace, match any token against thread titles
  const filteredWeeks: FilteredWeeks = useMemo(() => {
    if (!isSearching) {
      return weeks.map((w) => ({ week: w, threads: w.threads }))
    }
    const tokens = search.trim().toLowerCase().split(/\s+/)
    return weeks
      .map((w) => ({
        week: w,
        threads: w.threads.filter((t) =>
          tokens.some((tok) => t.title.toLowerCase().includes(tok))
        ),
      }))
      .filter((w) => w.threads.length > 0)
  }, [weeks, search, isSearching])

  const isDimmed = (weekNum: number) => {
    if (isSearching) return false
    if (hoveredWeek !== null) return hoveredWeek !== weekNum
    return currentWeekNum !== weekNum
  }

  const isHovered = (weekNum: number) => hoveredWeek === weekNum

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-zinc-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-950/70 backdrop-blur-lg">
        {/* Title row — centered */}
        <div className="max-w-5xl mx-auto px-4 py-5 flex items-center justify-center">
          <svg width="200" height="30" viewBox="0 0 200 30" fill="none" aria-hidden className="block">
            {/* 网 */}
            <text x="18" y="23" fontSize="23" fontWeight="500" fontFamily="'KaiTi', 'STKaiti', 'AR PL UKai CN', 'Kai', serif" fill="currentColor" className="text-sky-700 dark:text-sky-400" opacity="0.9">网</text>
            {/* 络 */}
            <text x="65" y="23" fontSize="23" fontWeight="500" fontFamily="'KaiTi', 'STKaiti', 'AR PL UKai CN', 'Kai', serif" fill="currentColor" className="text-sky-700 dark:text-sky-400" opacity="0.85">络</text>
            {/* 记 */}
            <text x="112" y="23" fontSize="23" fontWeight="500" fontFamily="'KaiTi', 'STKaiti', 'AR PL UKai CN', 'Kai', serif" fill="currentColor" className="text-sky-700 dark:text-sky-400" opacity="0.85">记</text>
            {/* 忆 */}
            <text x="159" y="23" fontSize="23" fontWeight="500" fontFamily="'KaiTi', 'STKaiti', 'AR PL UKai CN', 'Kai', serif" fill="currentColor" className="text-sky-700 dark:text-sky-400" opacity="0.9">忆</text>
          </svg>
        </div>

        {/* Second row — tabs · search · year slider */}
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

            {/* Search — centered */}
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

            {/* Year slider — right */}
            <div className="pb-2">
              <YearSlider years={years} selected={selectedYear} onChange={setSelectedYear} />
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-5xl mx-auto px-4 py-6">
        {/* ── Weekly tab ── */}
        {activeTab === "weekly" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredWeeks.length === 0 && (
              <p className="col-span-full text-center text-zinc-400 dark:text-zinc-600 py-12 text-sm">
                {isSearching ? "没有匹配的事件" : "暂无数据"}
              </p>
            )}
            {filteredWeeks.map(({ week, threads }) => (
              <WeekCard
                key={week.weekNumber}
                data={{ ...week, threads }}
                isDimmed={isDimmed(week.weekNumber)}
                isHovered={isHovered(week.weekNumber)}
                onHover={() => setHoveredWeek(week.weekNumber)}
                onLeave={() => setHoveredWeek(null)}
              />
            ))}
          </div>
        )}

        {/* ── Yearly tab ── */}
        {activeTab === "yearly" && (
          <div className="max-w-3xl mx-auto">
            {currentYearly ? (
              <YearlyCard data={currentYearly} />
            ) : (
              <p className="text-center text-zinc-400 dark:text-zinc-600 py-12 text-sm">
                暂无数据
              </p>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="max-w-5xl mx-auto px-4 py-6 text-center text-xs text-zinc-400 dark:text-zinc-600">
        网络记忆 · 聚合全网热点 · 仅供个人参考
      </footer>
    </div>
  )
}
