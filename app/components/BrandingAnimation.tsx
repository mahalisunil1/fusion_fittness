"use client"

import React, { useLayoutEffect, useRef } from "react"
import gsap from "gsap"

export default function BrandingAnimation() {
    const containerRef = useRef<HTMLDivElement>(null)

    useLayoutEffect(() => {
        if (!containerRef.current) return

        const ctx = gsap.context(() => {
            const fusionExtra = ".fusion-extra"
            const fitnessExtra = ".fitness-extra"
            const fTop = ".f-top"
            const fBottom = ".f-bottom"

            // Lock initial colors — GSAP must own these from frame 0 so repeat loops correctly
            gsap.set(fTop, { color: "#fbbf24" })
            gsap.set(fBottom, { color: "rgba(255,255,255,0.3)" })

            const tl = gsap.timeline({ repeat: -1, repeatDelay: 4 })

            // 1. Initial Pause
            tl.to({}, { duration: 1 })

            // 2. Collapse "FUSION FITNESS" -> "FF"
            tl.to([fusionExtra, fitnessExtra], {
                width: 0,
                opacity: 0,
                duration: 0.8,
                marginRight: 0,
                ease: "power3.inOut",
                stagger: 0.1
            })

            // 3. Tighten gap for initials
            tl.to(containerRef.current, { gap: "4px", duration: 0.3 }, "-=0.3")

            // 4. Slide Apart
            tl.to(fTop, { x: -15, duration: 0.6, ease: "back.out(2.5)" })
            tl.to(fBottom, { x: 15, duration: 0.6, ease: "back.out(2.5)" }, "<")

            // 5. Swap — color change fires exactly at midpoint (halfway through the 0.8s move)
            // First half of travel: letters move towards cross
            tl.to(fTop, {
                y: 16,
                x: 0,
                scale: 1.05,
                duration: 0.4,
                ease: "power2.in"
            })
            tl.to(fBottom, {
                y: -16,
                x: 0,
                scale: 1.05,
                duration: 0.4,
                ease: "power2.in"
            }, "<")

            // Exact crossover: swap colors
            tl.to(fTop, { color: "rgba(255,255,255,0.25)", duration: 0.01 })
            tl.to(fBottom, { color: "#fbbf24", duration: 0.01 }, "<")

            // Second half of travel: letters arrive in their new positions
            tl.to(fTop, {
                y: 32,
                x: 15,
                scale: 1.0,
                duration: 0.4,
                ease: "power2.out"
            })
            tl.to(fBottom, {
                y: -32,
                x: -15,
                scale: 1.0,
                duration: 0.4,
                ease: "power2.out"
            }, "<")

            // 6. Settle Pulse
            tl.to([fTop, fBottom], { scale: 1, duration: 0.3, ease: "elastic.out(1, 0.4)" })

            // 7. Hold in swapped FF state
            tl.to({}, { duration: 1.5 })

            // 8. Reset positions and colors — explicitly back to original colors
            tl.to(fTop, {
                y: 0,
                x: 0,
                color: "#fbbf24",
                duration: 0.7,
                ease: "power2.inOut"
            })
            tl.to(fBottom, {
                y: 0,
                x: 0,
                color: "rgba(255,255,255,0.3)",
                duration: 0.7,
                ease: "power2.inOut"
            }, "<")
            tl.to(containerRef.current, { gap: "0px", duration: 0.4 }, "<")

            // 9. Re-expand letters
            tl.to([fusionExtra, fitnessExtra], {
                width: "auto",
                opacity: 1,
                marginRight: "0.15em",
                duration: 0.8,
                ease: "power3.out",
                stagger: { from: "end", each: 0.1 }
            }, "-=0.2")

        }, containerRef)

        return () => ctx.revert()
    }, [])

    return (
        <div ref={containerRef} className="flex flex-col items-start cursor-default select-none pointer-events-none">
            <h2 className="text-3xl sm:text-4xl font-black tracking-tightest leading-none flex flex-col items-start">
                {/* Upper Line: FUSION — plain amber so GSAP can animate it */}
                <span className="flex items-baseline">
                    <span
                        className="f-top inline-block"
                        style={{ color: "#fbbf24" }}
                    >
                        F
                    </span>
                    <span
                        className="fusion-extra inline-block whitespace-nowrap mr-[0.15em]"
                        style={{ color: "#fbbf24" }}
                    >
                        USION
                    </span>
                </span>

                {/* Lower Line: FITNESS */}
                <span className="flex items-baseline">
                    <span
                        className="f-bottom inline-block"
                        style={{ color: "rgba(255,255,255,0.3)" }}
                    >
                        F
                    </span>
                    <span
                        className="fitness-extra inline-block whitespace-nowrap mr-[0.15em]"
                        style={{ color: "rgba(255,255,255,0.3)" }}
                    >
                        ITNESS
                    </span>
                </span>
            </h2>
        </div>
    )
}
