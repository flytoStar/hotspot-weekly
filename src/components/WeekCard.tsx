"use client"

import { type WeekData } from "@/data/mock"

interface WeekCardProps {
  data: WeekData
  isDimmed: boolean
  isHovered: boolean
  onHover: () => void
  onLeave: () => void
}

function FlameIcon() {
  return (
    <svg className="inline-block w-3 h-3" viewBox="0 0 12 12" fill="none" aria-hidden>
      <path
        d="M4.5 11c-2 0-3.5-1.5-3.5-3.5 0-1.5 1-2.5 1.5-3 .5-.5.5-1 .5-1s1 1 1 2c0 .5.5 1 1 1s1-.5 1-1c0-1.5.5-3.5 2-4.5 0 0 .5 1 .5 2.5 0 2-1.5 4.5-3.5 5 .5-.5 1-1.5 1-2.5 0-1-.5-1.5-.5-1.5-.5 1-1 2-1.5 2.5-.5.5-1 1.5-1 2.5 0 1 .5 2 1.5 2.5Z"
        fill="currentColor"
      />
    </svg>
  )
}

function ThreadTimeline({ title, heat, events }: WeekData["threads"][number]) {
  const single = events.length === 1
  return (
    <div>
      {/* Thread header */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-100 leading-snug">
          {title}
        </h3>
        <span className="shrink-0 flex items-center gap-1 text-xs font-mono font-medium text-amber-600 dark:text-amber-400">
          <FlameIcon />
          {heat}
        </span>
      </div>

      {single ? (
        /* Single event — plain layout, no timeline */
        <div>
          <span className="text-xs font-mono text-zinc-400 dark:text-zinc-500">
            {events[0].date}
          </span>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
            {events[0].summary}
          </p>
        </div>
      ) : (
        /* Multi-event — timeline with dots */
        <div className="relative pl-4 border-l-2 border-zinc-200 dark:border-zinc-700 space-y-3">
          {events.map((event, idx) => (
            <div key={idx} className="relative pb-1 last:pb-0">
              <div
                className={`
                  absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full
                  ring-2 ring-white dark:ring-zinc-900
                  ${idx === 0
                    ? "bg-zinc-400 dark:bg-zinc-500"
                    : "bg-white dark:bg-zinc-900 border-2 border-zinc-400 dark:border-zinc-500"
                  }
                `}
              />
              <span className="text-xs font-mono text-zinc-400 dark:text-zinc-500">
                {event.date}
              </span>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                {event.summary}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function WeekCard({ data, isDimmed, isHovered, onHover, onLeave }: WeekCardProps) {
  return (
    <div
      className={`
        relative rounded-2xl border border-zinc-200 dark:border-zinc-700/50
        bg-white dark:bg-zinc-900/80 backdrop-blur-sm
        p-5 transition-all duration-500
        ${isDimmed && !isHovered
          ? "opacity-20 blur-[1px] scale-[0.97]"
          : "opacity-100 blur-none scale-100"
        }
        ${isHovered ? "shadow-xl shadow-zinc-900/10 dark:shadow-black/30" : "shadow-sm"}
        hover:border-zinc-300 dark:hover:border-zinc-600
      `}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
    >
      {/* Week header */}
      <div className="flex items-baseline justify-between mb-4 pb-3 border-b border-zinc-100 dark:border-zinc-800">
        <div>
          <span className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
            W{data.weekNumber}
          </span>
          <h2 className="text-base font-bold text-zinc-800 dark:text-zinc-100 mt-0.5">
            {data.dateRange}
          </h2>
        </div>
      </div>

      {/* Threads */}
      <div className="space-y-4">
        {data.threads.map((thread) => (
          <ThreadTimeline key={thread.id} {...thread} />
        ))}
      </div>
    </div>
  )
}
