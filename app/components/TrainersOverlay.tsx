"use client"

import React, { useEffect, useMemo, useState } from "react"
import Image from "next/image"

interface Trainer {
    id: string
    name: string
    bio: string
    image: string
}

interface TrainersOverlayProps {
    trainers: Trainer[]
    progress: number
}

export default function TrainersOverlay({ trainers, progress }: TrainersOverlayProps) {
    const [reducedMotion, setReducedMotion] = useState(false)

    useEffect(() => {
        if (typeof window === "undefined") return
        const media = window.matchMedia("(prefers-reduced-motion: reduce)")
        const update = () => setReducedMotion(media.matches)
        update()
        media.addEventListener?.("change", update)
        return () => media.removeEventListener?.("change", update)
    }, [])

    /** 
     * CHOREOGRAPHED PROGRESS LOGIC:
     * Phase 1 (0.0 - 0.3): Entrance (Drawer Reveal). 
     * Phase 2 (0.3 - 1.0): Sequential Expansion.
     */
    const ENTRANCE_BUFFER = 0.3

    const expansionProgress = reducedMotion
        ? 1
        : Math.max(0, (progress - ENTRANCE_BUFFER) / (1 - ENTRANCE_BUFFER))

    const getExpansionFactor = (index: number) => {
        if (expansionProgress <= 0) return 0

        const totalTrainers = trainers.length
        const segmentWidth = 1 / totalTrainers
        const center = (index + 0.5) * segmentWidth

        let targetProgress = expansionProgress
        // Sticky boundary for last item to stay open
        if (index === totalTrainers - 1 && expansionProgress > center) {
            targetProgress = center
        }

        const smoothstep = (edge0: number, edge1: number, x: number) => {
            const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)))
            return t * t * (3 - 2 * t)
        }

        /** 
         * HOLD TIME LOGIC:
         * We define a 'plateau' where the factor stays at 1.0.
         * Increasing plateauWidth increases the 'scroll hold' for each trainer.
         */
        const plateauWidth = segmentWidth * 0.4 // stays 100% open for 40% of its segment
        const dist = Math.abs(targetProgress - center)

        if (dist <= plateauWidth / 2) return 1

        // Fall-off calculation
        const transitionWidth = (segmentWidth - plateauWidth) / 2 + 0.15
        const raw = Math.max(0, 1 - ((dist - plateauWidth / 2) / transitionWidth))
        const eased = smoothstep(0, 1, raw)
        return Math.pow(eased, 0.8)
    }

    if (!trainers || trainers.length === 0) return null

    return (
        <div className="relative z-[60] flex h-screen w-full flex-col lg:flex-row lg:items-center overflow-hidden bg-transparent font-sans">
            {/* Left Side: Dramatic Title Card (Pinned) */}
            <div className="hidden lg:flex w-full flex-col justify-start pt-[20vh] px-6 py-10 lg:h-full lg:w-[45%] lg:px-20 lg:pb-32 pointer-events-none">
                <div className="max-w-xl">
                    <p className="trainers-title text-3xl tracking-tighter sm:text-4xl lg:text-6xl text-white leading-[0.9]">
                        Our<br />Trainers
                    </p>
                    <div className="trainers-subtitle-line mt-6 h-px w-16 bg-cyan-500/50 origin-left" />
                    <p className="trainers-subtitle mt-6 text-[9px] sm:text-[11px] uppercase tracking-[0.5em] text-white/40">
                        Elite Performance Authority
                    </p>
                </div>
            </div>

            {/* Right Side: Architectural Sidebar with Phased Animation */}
            <div className="relative h-full w-full lg:w-[55%] pointer-events-auto flex flex-col">
                <div className="trainers-drawer relative flex-1 flex flex-col border-white/10 bg-black/40 p-6 backdrop-blur-3xl sm:p-10 lg:border-l overflow-hidden">
                    <div className="trainer-glow pointer-events-none absolute left-0 top-0 h-full w-px bg-gradient-to-b from-white/40 via-white/10 to-transparent blur-[1px]" />

                    <div className="trainers-drawer-header flex items-center justify-between text-[9px] uppercase tracking-[0.5em] text-white/20 mb-10">
                        <span>Fusion Fitness Core</span>
                        <div className="flex items-center gap-4">
                            <span className="h-px w-10 bg-white/5" />
                            <span>Selection</span>
                        </div>
                    </div>

                    <div className="flex-1 flex flex-col justify-center gap-2 overflow-hidden">
                        {trainers.map((trainer, index) => {
                            const expansionFactor = getExpansionFactor(index)
                            const isActive = expansionFactor > 0.3

                            return (
                                <div
                                    key={trainer.id}
                                    className="trainer-item group relative rounded-2xl px-2 sm:px-4 transition-colors duration-500 hover:bg-white/5"
                                    style={{
                                        opacity: 0.25 + expansionFactor * 0.75,
                                        transform: `translateX(${(1 - Math.max(0.1, expansionFactor)) * 10}px)`,
                                        transition: "opacity 600ms ease, transform 600ms ease"
                                    }}
                                >
                                    {/* Header revealing trainer identity - SMALLER FONTS */}
                                    <div className="flex items-center justify-between gap-4 py-4 sm:py-5 cursor-default">
                                        <div className="flex items-center gap-6 sm:gap-10">
                                            <span className={`text-[10px] font-mono transition-colors duration-700 ${isActive ? "text-cyan-400" : "text-white/10"}`}>
                                                {trainer.id}
                                            </span>
                                            <span className={`text-xl sm:text-2xl lg:text-3xl tracking-tighter transition-all duration-700 ${isActive ? "text-white" : "text-white/60"}`}>
                                                {trainer.name}
                                            </span>
                                        </div>
                                        <div className={`relative h-5 w-5 flex items-center justify-center transition-all duration-700 ${isActive ? "rotate-45" : "rotate-0 opacity-20"}`}>
                                            <div className="absolute h-[1px] w-4 bg-white" />
                                            <div className="absolute h-4 w-[1px] bg-white" />
                                        </div>
                                    </div>

                                    {/* Sub-progress line for "Fidelity" feel */}
                                    <div className="relative h-px w-full bg-white/5 overflow-hidden">
                                        <div
                                            className="absolute inset-0 bg-gradient-to-r from-cyan-500/40 to-white/10 origin-left transition-transform duration-500 ease-out"
                                            style={{ transform: `scaleX(${expansionFactor})` }}
                                        />
                                    </div>

                                    {/* Sequential Bio Reveal - SMALLER CARDS */}
                                    <div
                                        className="overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]"
                                        style={{
                                            maxHeight: isActive ? '420px' : '0px',
                                            opacity: expansionFactor,
                                            marginTop: isActive ? '1.5rem' : '0rem',
                                            marginBottom: isActive ? '1.5rem' : '0rem'
                                        }}
                                    >
                                        <div className="trainer-content flex flex-col sm:flex-row gap-6 sm:gap-10 items-center">
                                            {/* Photographic Focus - SMALLER dimensions & NO BLUR */}
                                            <div className="trainer-photo relative h-32 w-28 sm:h-48 sm:w-44 flex-shrink-0 overflow-hidden rounded-xl border border-white/5 bg-white/5 transition-all duration-1000"
                                                style={{
                                                    transform: `scale(${0.95 + expansionFactor * 0.05})`,
                                                    filter: `grayscale(${1 - expansionFactor})`
                                                }}
                                            >
                                                <Image
                                                    src={trainer.image}
                                                    alt={trainer.name}
                                                    fill
                                                    sizes="300px"
                                                    priority={index < 2}
                                                    className="object-cover"
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                                            </div>

                                            {/* Character Story - SMALLER FONT */}
                                            <div className="flex flex-col justify-center flex-1 py-1 self-center">
                                                <p className="text-sm sm:text-lg lg:text-xl leading-[1.35] text-white/90 max-w-xl font-semibold tracking-tight">
                                                    {trainer.bio}
                                                </p>
                                                <div className="mt-8 flex items-center gap-4 transition-all duration-1000"
                                                    style={{ opacity: isActive ? 0.6 : 0, transform: `translateY(${isActive ? 0 : 20}px)` }}>
                                                    <div className="h-[1px] w-16 bg-cyan-500" />
                                                    <span className="text-[8px] uppercase tracking-[0.4em] text-white/50">
                                                        Master Coach Tier
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>

                </div>
            </div>
        </div>
    )
}
