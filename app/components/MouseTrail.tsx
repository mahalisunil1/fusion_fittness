"use client"

import { useEffect, useMemo, useRef } from "react"

const DEFAULT_COUNT = 12

export default function MouseTrail({
  count = DEFAULT_COUNT,
}: {
  count?: number
}) {
  const dotsRef = useRef<HTMLDivElement[]>([])
  const rafRef = useRef<number | null>(null)
  const isActiveRef = useRef(false)
  const mouseRef = useRef({ x: 0, y: 0 })
  const idleRef = useRef<number | null>(null)

  const sizes = useMemo(
    () => Array.from({ length: count }, (_, i) => 14 - i * 0.5),
    [count]
  )

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return

    const total = count
    const positions = Array.from({ length: total }, () => ({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    }))

    let targetX = window.innerWidth / 2
    let targetY = window.innerHeight / 2

    const fadeOut = () => {
      isActiveRef.current = false
    }

    const fadeIn = () => {
      isActiveRef.current = true
      if (idleRef.current) {
        window.clearTimeout(idleRef.current)
        idleRef.current = null
      }
      idleRef.current = window.setTimeout(fadeOut, 300)
    }

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX
      targetY = e.clientY
      mouseRef.current.x = targetX
      mouseRef.current.y = targetY
      fadeIn()
    }

    const onLeave = () => {
      isActiveRef.current = false
    }

    const animate = () => {
      let prevX = targetX
      let prevY = targetY

      for (let i = 0; i < total; i++) {
        const pos = positions[i]
        const ease = 0.32 - i * 0.008
        pos.x += (prevX - pos.x) * ease
        pos.y += (prevY - pos.y) * ease

        const el = dotsRef.current[i]
        if (el) {
          const opacityBase = 0.5 - i * 0.035
          const opacity = isActiveRef.current ? opacityBase : opacityBase * 0.15
          const scale = 1 - i * 0.03
          el.style.opacity = String(Math.max(0, opacity))
          el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) scale(${scale})`
        }

        prevX = pos.x
        prevY = pos.y
      }

      rafRef.current = requestAnimationFrame(animate)
    }

    window.addEventListener("mousemove", onMove, { passive: true })
    window.addEventListener("mouseleave", onLeave)
    rafRef.current = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener("mousemove", onMove)
      window.removeEventListener("mouseleave", onLeave)
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      if (idleRef.current) window.clearTimeout(idleRef.current)
    }
  }, [count])

  return (
    <div className="pointer-events-none fixed inset-0 z-[9996]">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          ref={(el) => {
            if (el) dotsRef.current[index] = el
          }}
          className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 rounded-full will-change-transform"
          style={{
            width: `${sizes[index]}px`,
            height: `${sizes[index]}px`,
            background:
              "radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.35) 40%, rgba(255,255,255,0) 70%)",
            filter: `blur(${Math.min(10, index * 0.5)}px)`,
            mixBlendMode: "screen",
            opacity: 0,
          }}
        />
      ))}
    </div>
  )
}
