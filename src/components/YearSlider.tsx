"use client"

interface YearSliderProps {
  years: number[]
  selected: number
  onChange: (year: number) => void
}

export default function YearSlider({ years, selected, onChange }: YearSliderProps) {
  const idx = years.indexOf(selected)

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={() => idx > 0 && onChange(years[idx - 1])}
        disabled={idx <= 0}
        className="w-7 h-7 flex items-center justify-center rounded-full text-base font-bold text-zinc-500 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-20 disabled:pointer-events-none transition-colors"
      >
        ‹
      </button>
      <span className="min-w-[4ch] text-center text-sm font-semibold text-zinc-800 dark:text-zinc-200 select-none tabular-nums">
        {selected}
      </span>
      <button
        onClick={() => idx < years.length - 1 && onChange(years[idx + 1])}
        disabled={idx >= years.length - 1}
        className="w-7 h-7 flex items-center justify-center rounded-full text-base font-bold text-zinc-500 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-20 disabled:pointer-events-none transition-colors"
      >
        ›
      </button>
    </div>
  )
}
