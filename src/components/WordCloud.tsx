"use client"

import { type YearData } from "@/data/mock"

interface WordCloudProps {
  data: YearData
  variant?: "full" | "bg"
}

function hashTag(tag: string, index: number) {
  let h = 0
  for (let i = 0; i < tag.length; i++) {
    h = (h * 31 + tag.charCodeAt(i)) & 0xffffffff
  }
  return { h: Math.abs(h), index }
}

const bgSizes = [
  "text-[11px]", "text-xs", "text-sm", "text-base",
]
const bgWeights = ["font-normal", "font-medium"]
const bgColors = [
  "text-zinc-400 dark:text-zinc-700",
  "text-zinc-300 dark:text-zinc-800",
  "text-zinc-200 dark:text-zinc-900",
]
const bgTopColors = [
  "text-amber-300/70 dark:text-amber-500/40",
  "text-orange-300/70 dark:text-orange-500/40",
  "text-rose-300/70 dark:text-rose-500/40",
  "text-pink-300/70 dark:text-pink-500/40",
]

const sizes = [
  "text-xs", "text-sm", "text-base", "text-lg",
  "text-xl", "text-2xl", "text-3xl", "text-4xl",
]
const weights = ["font-normal", "font-medium", "font-semibold", "font-bold"]
const colors = [
  "text-zinc-400 dark:text-zinc-600",
  "text-zinc-500 dark:text-zinc-500",
  "text-zinc-600 dark:text-zinc-400",
  "text-zinc-700 dark:text-zinc-300",
]
const topColors = [
  "text-amber-500 dark:text-amber-400",
  "text-orange-500 dark:text-orange-400",
  "text-red-500 dark:text-red-400",
  "text-rose-600 dark:text-rose-400",
  "text-pink-500 dark:text-pink-400",
]

export default function WordCloud({ data, variant = "full" }: WordCloudProps) {
  // ── Background variant ──
  if (variant === "bg") {
    const entries = data.allTags.map((tag, i) => {
      const { h } = hashTag(tag, i)
      return {
        tag,
        size: bgSizes[h % bgSizes.length],
        weight: bgWeights[h % bgWeights.length],
        color: bgColors[h % bgColors.length],
        rotate: h % 5 === 0 ? "-rotate-6" : h % 5 === 1 ? "rotate-3" : "rotate-0",
      }
    })

    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
        {/* Tag cloud */}
        <div className="flex flex-wrap content-center justify-center gap-x-6 gap-y-4 p-16 opacity-40 dark:opacity-25">
          {entries.map((e, i) => (
            <span
              key={i}
              className={`${e.size} ${e.weight} ${e.color} ${e.rotate}`}
              style={{
                transform: `translate(${Math.sin(i * 1.3) * 16}px, ${Math.cos(i * 0.7) * 10}px)`,
              }}
            >
              {e.tag}
            </span>
          ))}
        </div>
        {/* Top events — slightly more visible */}
        <div className="absolute inset-0 flex flex-wrap content-center justify-center gap-x-6 gap-y-3 p-20 opacity-50 dark:opacity-30">
          {data.topEvents.slice(0, 6).map((ev, i) => {
            const { h } = hashTag(ev.title, i)
            return (
              <span
                key={i}
                className={`text-sm md:text-base font-semibold ${bgTopColors[i % bgTopColors.length]} ${i % 3 === 0 ? "-rotate-2" : i % 3 === 1 ? "rotate-3" : "rotate-0"}`}
                style={{
                  transform: `translate(${Math.sin(i * 2.1) * 20}px, ${Math.cos(i * 1.3) * 14}px)`,
                }}
              >
                {ev.title}
              </span>
            )
          })}
        </div>
      </div>
    )
  }

  // ── Full variant (yearly tab) ──
  const tagEntries = data.allTags.map((tag, i) => {
    const { h } = hashTag(tag, i)
    return {
      tag,
      size: sizes[h % 4],
      weight: weights[h % 4],
      color: colors[h % colors.length],
      rotate: h % 5 === 0 ? "-rotate-6" : h % 5 === 1 ? "rotate-3" : "rotate-0",
    }
  })

  const topEntries = data.topEvents.map((ev, i) => {
    const { h } = hashTag(ev.title, i)
    return {
      title: ev.title,
      heat: ev.heat,
      size: sizes[4 + (i % 4)],
      weight: "font-bold",
      color: topColors[i % topColors.length],
      rotate: i % 3 === 0 ? "-rotate-3" : i % 3 === 1 ? "rotate-2" : "rotate-0",
    }
  })

  return (
    <div className="relative w-full min-h-[420px] overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-700/50 bg-white dark:bg-zinc-900/50">
      {/* Background tags */}
      <div className="absolute inset-0 flex flex-wrap content-center justify-center gap-x-4 gap-y-3 p-8 opacity-30">
        {tagEntries.map((e, i) => (
          <span
            key={i}
            className={`${e.size} ${e.weight} ${e.color} ${e.rotate} select-none transition-transform duration-300 hover:scale-110`}
            style={{
              transform: `translate(${Math.sin(i * 1.3) * 8}px, ${Math.cos(i * 0.7) * 6}px)`,
            }}
          >
            {e.tag}
          </span>
        ))}
      </div>

      {/* Top 10 highlighted */}
      <div className="relative flex flex-col items-center justify-center gap-3 p-12 pt-16">
        <h3 className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-2">
          {data.year} 年度十大事件
        </h3>
        {topEntries.map((e, i) => (
          <div
            key={i}
            className={`
              ${e.size} ${e.weight} ${e.color} ${e.rotate}
              text-center leading-tight transition-all duration-300
              hover:scale-110 cursor-default
              ${i < 3 ? "drop-shadow-lg" : ""}
            `}
          >
            <span>#{i + 1} </span>
            {e.title}
            <span className="ml-2 text-xs opacity-60">{e.heat}分</span>
          </div>
        ))}
      </div>
    </div>
  )
}
