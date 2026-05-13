"use client"

import { useEffect, useRef } from "react"

export interface SectionObserverOptions {
  selector?: string
  root?: Element | null
  rootMargin?: string
  threshold?: number | number[]
  transitionDelayMs?: number
  onEnter?: (index: number, element: HTMLElement) => void
}

export function useSectionObserver(
  containerRef: React.RefObject<HTMLElement | null>,
  {
    selector = ".story-panel",
    root = null,
    rootMargin = "0px 0px -30% 0px",
    threshold = 0.35,
    transitionDelayMs = 200,
    onEnter,
  }: SectionObserverOptions = {}
) {
  const activeIndexRef = useRef<number>(-1)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const sections = Array.from(
      container.querySelectorAll<HTMLElement>(selector)
    )
    if (sections.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)

        if (visible.length === 0) return
        const top = visible[0].target as HTMLElement
        const index = sections.indexOf(top)
        if (index < 0 || index === activeIndexRef.current) return

        activeIndexRef.current = index
        onEnter?.(index, top)

        if (timerRef.current) {
          window.clearTimeout(timerRef.current)
        }
        timerRef.current = window.setTimeout(() => {
          window.dispatchEvent(
            new CustomEvent("webgl-pair", {
              detail: {
                current: index,
                next: Math.min(sections.length - 1, index + 1),
              },
            })
          )
        }, transitionDelayMs)
      },
      { root, rootMargin, threshold }
    )

    sections.forEach((section) => observer.observe(section))

    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current)
      }
      observer.disconnect()
    }
  }, [containerRef, selector, root, rootMargin, threshold, transitionDelayMs, onEnter])
}
