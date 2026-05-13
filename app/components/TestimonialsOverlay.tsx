"use client"

import React, { useRef, useMemo, useCallback } from "react"

// Helper: release overflow-hidden from parent once animation ends
const releaseOverflow = (e: React.AnimationEvent<HTMLElement>) => {
    const parent = e.currentTarget.parentElement
    if (parent) parent.style.overflow = 'visible'
}

interface Testimonial {
    title: string
    desc: string
    rating: number
    initials: string
}

interface TestimonialsOverlayProps {
    testimonials: Testimonial[]
    progress: number
}

export default function TestimonialsOverlay({ testimonials, progress }: TestimonialsOverlayProps) {
    const railRef = useRef<HTMLDivElement>(null)
    const containerRef = useRef<HTMLDivElement>(null)

    // Calculate split progress phases for a cleaner "reveal then slide" vibe
    // Phase 1: Prestigious Vertical Reveal (0.0 - 0.4)
    // Phase 2: Cinematic Horizontal Glide (0.4 - 1.0)
    
    // Smooth easing function for reveal (ease-out-quint style)
    const t = Math.min(1, progress / 0.4)
    const revealProgress = 1 - Math.pow(1 - t, 4) // Ease out quartic
    
    // Explicit Glide Logic (Starts only after reveal is complete)
    const glideProgress = progress > 0.4 ? (progress - 0.4) / 0.6 : 0

    // Reveal Styles
    const opacity = revealProgress
    const translateY = 80 * (1 - revealProgress)
    const blur = 15 * (1 - revealProgress)
    const scale = 0.9 + (0.1 * revealProgress)

    // Calculate horizontal translation based on glideProgress
    const translateX = useMemo(() => {
        if (!railRef.current || !containerRef.current) return 0
        const railWidth = railRef.current.scrollWidth
        const containerWidth = containerRef.current.clientWidth
        const maxScroll = Math.max(0, railWidth - containerWidth)
        return -maxScroll * glideProgress
    }, [glideProgress, testimonials])

    if (!testimonials || testimonials.length === 0) return null

    return (
        <div 
            className="relative h-full w-full flex flex-col justify-start pt-32 lg:pt-36 overflow-hidden pointer-events-none font-sans will-change-transform"
            style={{
                opacity,
                // Only apply blur if significant to save GPU
                filter: blur > 0.5 ? `blur(${blur}px)` : 'none',
                transform: `translateY(${translateY}px) scale(${scale})`,
                willChange: "transform, opacity"
            }}
        >
            {/* Header/Title Block - Staggered Reveal Target */}
            <div className="px-6 sm:px-10 lg:px-24 mb-6 lg:mb-10">
                <div className="overflow-hidden mb-2">
                    <p className="testimonials-kicker text-[10px] sm:text-xs uppercase tracking-[0.5em] text-cyan-400/80" onAnimationEnd={releaseOverflow}>
                        Vanguard Community
                    </p>
                </div>
                <div className="overflow-hidden">
                    <h2 className="testimonials-title text-4xl sm:text-6xl lg:text-8xl tracking-tighter leading-[0.85] text-white" onAnimationEnd={releaseOverflow}>
                        Testimonials
                    </h2>
                </div>
                <div className="max-w-2xl overflow-hidden mt-4 opacity-60">
                    <p className="testimonials-desc text-sm sm:text-base lg:text-lg leading-relaxed text-white/80" onAnimationEnd={releaseOverflow}>
                        What our members say about training at Fusion Fitness. Real results, real confidence, and a coaching-first experience.
                    </p>
                </div>
            </div>

            {/* Horizontal Rail Container */}
            <div
                ref={containerRef}
                className="testimonials-cards-container relative w-full overflow-hidden"
            >
                <div
                    ref={railRef}
                    className="testimonials-rail flex h-[35vh] sm:h-[35vh] lg:h-[35vh] flex-nowrap items-center gap-6 px-6 sm:px-10 lg:px-24 will-change-transform"
                    style={{ transform: `translateX(${translateX}px)` }}
                >
                    {testimonials.map((item, index) => (
                        <div
                            key={`${item.title}-${index}`}
                            className="testimonials-card min-w-[70vw] rounded-3xl border border-white/30 bg-white/10 p-6 pr-8 backdrop-blur-xl sm:min-w-[54vw] sm:p-7 lg:min-w-[44vw] lg:p-8 text-left pointer-events-auto self-stretch flex flex-col"
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/40 bg-white/10 text-sm font-semibold tracking-[0.2em] text-white">
                                        {item.initials}
                                    </div>
                                    <div>
                                        <p className="text-2xl font-semibold leading-tight text-white sm:text-3xl">
                                            {item.title}
                                        </p>
                                        <div className="mt-2 flex items-center gap-1 text-white/80">
                                            {Array.from({ length: 5 }).map((_, idx) => {
                                                const filled = idx < item.rating
                                                return (
                                                    <span key={`${item.title}-star-${idx}`} aria-hidden="true">
                                                        <svg
                                                            className={`h-4 w-4 ${filled ? "text-cyan-300 drop-shadow-[0_0_6px_rgba(34,211,238,0.45)]" : "text-white/30"}`}
                                                            viewBox="0 0 24 24"
                                                            fill="currentColor"
                                                        >
                                                            <path d="M12 2.75l2.93 5.93 6.55.95-4.74 4.62 1.12 6.52L12 17.9l-5.86 3.07 1.12-6.52L2.52 9.63l6.55-.95L12 2.75z" />
                                                        </svg>
                                                    </span>
                                                )
                                            })}
                                        </div>
                                    </div>
                                </div>
                                <span className="text-xs uppercase tracking-[0.35em] text-white/70 hidden sm:block">
                                    Verified
                                </span>
                            </div>

                            <p className="mt-6 text-base font-light leading-relaxed text-white/90 sm:text-lg line-clamp-4 overflow-hidden">
                                {item.desc}
                            </p>
                        </div>
                    ))}

                    {/* Final Filler Section for smooth scroll end */}
                    <div className="min-w-[42vw] sm:min-w-[30vw] lg:min-w-[24vw]">
                        <p className="text-2xl font-light leading-tight text-white/80 sm:text-3xl">
                            Scroll Down
                        </p>
                        <p className="mt-4 text-sm font-light text-white/60">
                            Continue to the next section.
                        </p>
                    </div>
                </div>
            </div>

            {/* Background Narrative Clues */}
            <div className="absolute top-1/2 left-0 -translate-y-1/2 -ml-20 pointer-events-none opacity-[0.02] select-none">
                <h1 className="text-[30vw] uppercase tracking-tighter">VOICE</h1>
            </div>
        </div>
    )
}
