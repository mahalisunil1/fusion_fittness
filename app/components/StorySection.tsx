"use client"

import React from "react"

export default function StorySection({
  children,
  bg,
  story,
  className,
  style,
}: {
  children: React.ReactNode
  bg: string
  story?: string
  className?: string
  style?: React.CSSProperties
}) {
  return (
    <section
      className={`story-panel relative h-screen w-full flex items-center justify-center text-white text-7xl  ${className ?? ""}`}
      style={{ background: bg, ...style }}
      data-story={story}
    >
      {children}
    </section>
  )
}
