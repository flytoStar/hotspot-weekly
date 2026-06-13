import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "热点周记 — 每周要闻聚合",
  description: "聚合全网热点事件，每周精选展示，年度十大盘点",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full font-sans bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200">
        {children}
      </body>
    </html>
  )
}
