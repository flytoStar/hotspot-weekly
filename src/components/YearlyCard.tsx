"use client"

import { type YearData } from "@/data/mock"

interface YearlyCardProps {
  data: YearData
}

export default function YearlyCard({ data }: YearlyCardProps) {
  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-zinc-700/50 bg-white dark:bg-zinc-900/80 backdrop-blur-sm p-6">
      <div className="flex items-center justify-between mb-5 pb-3 border-b border-zinc-100 dark:border-zinc-800">
        <h2 className="text-base font-bold text-zinc-800 dark:text-zinc-100">
          {data.year} 年度大事
        </h2>
        <span className="text-xs font-mono text-zinc-400 dark:text-zinc-500">
          TOP 10
        </span>
      </div>

      <div className="space-y-0">
        {data.topEvents.map((ev, i) => (
          <div
            key={i}
            className="flex items-center gap-4 py-3 border-b border-zinc-50 dark:border-zinc-800/50 last:border-0"
          >
            {/* Rank */}
            <span
              className={`
                shrink-0 w-6 h-6 rounded-full flex items-center justify-center
                text-xs font-bold
                ${i < 3
                  ? "bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400"
                  : "bg-zinc-50 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500"
                }
              `}
            >
              {i + 1}
            </span>

            {/* Title */}
            <span className="flex-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
              {ev.title}
            </span>

            {/* Heat bar */}
            <div className="flex items-center gap-2">
              <div className="w-16 h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-red-500"
                  style={{ width: `${ev.heat}%` }}
                />
              </div>
              <span className="text-xs font-mono text-zinc-400 dark:text-zinc-500 w-8 text-right">
                {ev.heat}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
