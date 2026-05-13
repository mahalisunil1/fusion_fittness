"use client"

import { useEffect, useRef } from "react"
import gsap from "gsap"

export default function AudioVisualizer({ isPlaying, isDark = false }: { isPlaying: boolean; isDark?: boolean }) {
    const canvasRef = useRef<HTMLCanvasElement>(null)

    // Ref for animation frame loop
    const rafRef = useRef<number>(0)

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext("2d")
        if (!ctx) return

        // Set resolution
        const dpr = window.devicePixelRatio || 1
        canvas.width = 30 * dpr
        canvas.height = 14 * dpr
        ctx.scale(dpr, dpr)

        const bars = 4
        const spacing = 2
        const width = 2 // bar width
        // Total width approx = (2+2)*4 = 16px wide

        // Each bar has target height and current height
        const barStates = Array.from({ length: bars }).map(() => ({
            height: 2,
            target: 2
        }))

        const render = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height)
            ctx.fillStyle = isDark ? "#0b0b10" : "white"

            const maxH = 12

            barStates.forEach((bar, i) => {
                if (isPlaying) {
                    // Randomly change target height if close
                    if (Math.abs(bar.height - bar.target) < 0.5) {
                        bar.target = Math.random() * (maxH - 2) + 2
                    }
                    // Lerp towards target
                    bar.height += (bar.target - bar.height) * 0.2
                } else {
                    // Return to base
                    bar.target = 2
                    bar.height += (bar.target - bar.height) * 0.2
                }

                // Draw
                // Center horizontally: total width = bars * (w + s) - s
                // Let's just draw left to right
                const x = i * (width + spacing)
                const h = bar.height
                const y = 14 - h // align bottom

                // Rounded rect? manual draw
                ctx.fillRect(x, y, width, h)
            })

            rafRef.current = requestAnimationFrame(render)
        }

        render()

        return () => {
            cancelAnimationFrame(rafRef.current)
        }
    }, [isPlaying])

    return (
        <canvas
            ref={canvasRef}
            style={{ width: 30, height: 14 }}
            className="opacity-80 relative left-2"
        />
    )
}
