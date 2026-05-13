"use client"

import { useEffect, useRef } from "react"
import gsap from "gsap"

export default function ScrollIndicator() {
    const lineRef = useRef<HTMLDivElement>(null)
    const textRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const line = lineRef.current
        const text = textRef.current
        if (!line || !text) return

        const tl = gsap.timeline({ repeat: -1 })

        tl.fromTo(line, 
            { scaleY: 0, transformOrigin: "top center" },
            { scaleY: 1, duration: 1.5, ease: "power2.inOut" }
        )
        .to(line, 
            { scaleY: 0, transformOrigin: "bottom center", duration: 1.5, ease: "power2.inOut" }
        )

        gsap.fromTo(text, 
            { opacity: 0.4 }, 
            { opacity: 1, duration: 1.5, repeat: -1, yoyo: true, ease: "sine.inOut" }
        )

        return () => {
            tl.kill()
        }
    }, [])

    return (
        <div className="scroll-indicator-root absolute bottom-10 right-6 sm:bottom-14 sm:right-10 flex flex-col items-center gap-6 z-30 pointer-events-none">
            <div 
                ref={textRef}
                className="font-sans text-[10px] uppercase tracking-[0.5em] text-white/60 [writing-mode:vertical-lr] rotate-180"
            >
                Scroll
            </div>
            <div className="h-16 w-[1px] bg-white/10 relative overflow-hidden">
                <div 
                    ref={lineRef}
                    className="absolute inset-0 w-full bg-cyan-500/60"
                />
            </div>
        </div>
    )
}
