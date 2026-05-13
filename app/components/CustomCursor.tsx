"use client"

import { useEffect, useRef } from "react"
import gsap from "gsap"

export default function CustomCursor() {
    const cursorRef = useRef<HTMLDivElement>(null)
    const followerRef = useRef<HTMLDivElement>(null)
    const trailRefs = useRef<HTMLDivElement[]>([])
    const sparkleRefs = useRef<HTMLDivElement[]>([])
    const rafRef = useRef<number | null>(null)

    useEffect(() => {
        if (window.matchMedia("(pointer: coarse)").matches) return // Disable on touch devices

        const cursor = cursorRef.current
        const follower = followerRef.current
        if (!cursor || !follower) return

        let targetX = 0
        let targetY = 0
        const trailCount = trailRefs.current.length
        const trailPositions = Array.from({ length: trailCount }, () => ({
            x: 0,
            y: 0,
        }))

        let sparkleTick = 0
        const animateTrail = () => {
            let prevX = targetX
            let prevY = targetY
            trailRefs.current.forEach((el, index) => {
                const pos = trailPositions[index]
                if (el) {
                    pos.x += (prevX - pos.x) * (index === 0 ? 0.35 : 0.25)
                    pos.y += (prevY - pos.y) * (index === 0 ? 0.35 : 0.25)
                    el.style.transform = `translate(${pos.x}px, ${pos.y}px)`
                    prevX = pos.x
                    prevY = pos.y
                }
            })
            sparkleTick += 1
            if (sparkleTick % 6 === 0) {
                const sparkle = sparkleRefs.current[sparkleTick % sparkleRefs.current.length]
                if (sparkle) {
                    sparkle.style.transform = `translate(${targetX}px, ${targetY}px)`
                    sparkle.animate(
                        [
                            { opacity: 0, transform: `translate(${targetX}px, ${targetY}px) scale(0.4)` },
                            { opacity: 0.6, transform: `translate(${targetX + 4}px, ${targetY - 6}px) scale(1)` },
                            { opacity: 0, transform: `translate(${targetX + 10}px, ${targetY - 12}px) scale(0.6)` },
                        ],
                        { duration: 500, easing: "ease-out" }
                    )
                }
            }
            rafRef.current = requestAnimationFrame(animateTrail)
        }

        const moveCursor = (e: MouseEvent) => {
            targetX = e.clientX
            targetY = e.clientY
            gsap.to(cursor, {
                x: e.clientX,
                y: e.clientY,
                duration: 0.1,
                ease: "power2.out"
            })
            gsap.to(follower, {
                x: e.clientX,
                y: e.clientY,
                duration: 0.5,
                ease: "power2.out"
            })
        }

        const hoverInputs = document.querySelectorAll("a, button, input, [data-hover]")

        hoverInputs.forEach((el) => {
            el.addEventListener("mouseenter", () => {
                gsap.to(cursor, { scale: 0, duration: 0.2 })
                gsap.to(follower, { scale: 1.5, borderColor: "rgba(255,255,255,0.8)", duration: 0.2 })
            })
            el.addEventListener("mouseleave", () => {
                gsap.to(cursor, { scale: 1, duration: 0.2 })
                gsap.to(follower, { scale: 1, borderColor: "rgba(255,255,255,0.3)", duration: 0.2 })
            })
        })

        window.addEventListener("mousemove", moveCursor)
        if (rafRef.current === null) {
            rafRef.current = requestAnimationFrame(animateTrail)
        }

        return () => {
            window.removeEventListener("mousemove", moveCursor)
            if (rafRef.current !== null) {
                cancelAnimationFrame(rafRef.current)
                rafRef.current = null
            }
        }
    }, [])

    return (
        <>
            <div
                ref={cursorRef}
                className="fixed top-0 left-0 w-2 h-2 bg-white rounded-full pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2 mix-blend-difference hidden sm:block shadow-[0_0_8px_rgba(120,220,255,0.45)]"
            />
            <div
                ref={followerRef}
                className="fixed top-0 left-0 w-10 h-10 border border-white/30 rounded-full pointer-events-none z-[9998] -translate-x-1/2 -translate-y-1/2 transition-colors duration-300 hidden sm:block shadow-[0_0_14px_rgba(120,220,255,0.2)]"
            />
            {Array.from({ length: 6 }).map((_, index) => (
                <div
                    key={index}
                    ref={(el) => {
                        if (el) trailRefs.current[index] = el
                    }}
                    className="fixed top-0 left-0 h-2 w-2 rounded-full bg-white/30 pointer-events-none z-[9997] -translate-x-1/2 -translate-y-1/2 hidden sm:block"
                    style={{ opacity: 0.4 - index * 0.05 }}
                />
            ))}
            {Array.from({ length: 8 }).map((_, index) => (
                <div
                    key={`sparkle-${index}`}
                    ref={(el) => {
                        if (el) sparkleRefs.current[index] = el
                    }}
                    className="fixed top-0 left-0 h-1.5 w-1.5 rounded-full bg-white/70 pointer-events-none z-[9997] -translate-x-1/2 -translate-y-1/2 hidden sm:block"
                />
            ))}
        </>
    )
}
