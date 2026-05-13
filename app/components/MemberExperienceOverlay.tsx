"use client"

import React from "react"

interface ExperiencePillar {
    title: string
    description: string
    icon: string
}

const EXPERIENCE_PILLARS: ExperiencePillar[] = [
    {
        title: "ELITE ACCESS",
        description: "24/7 Biometric Entry & Personalized Concierge. Experience a level of service where your needs are anticipated, from personalized workout kits to post-training nutrition.",
        icon: "✦"
    },
    {
        title: "HYPER-RESULTS",
        description: "AI-Driven Biometrics & Performance Analytics. Track your progress with real-time biometric data, custom growth algorithms, and elite coaching consultations.",
        icon: "◈"
    },
    {
        title: "LUXURY AMENITIES",
        description: "Post-Training Cryotherapy & Panoramic Sauna. Recover in a sanctuary designed for elite restoration, featuring advanced thermal cycles and serene relaxation zones.",
        icon: "✧"
    }
]

interface MemberExperienceOverlayProps {
    progress: number
}

export default function MemberExperienceOverlay({ progress }: MemberExperienceOverlayProps) {
    // Phase splits
    // 0.0 - 0.2: Title entrance
    // 0.2 - 0.8: Pillars staggered deblur reveal
    // 0.8 - 0.95: Stable hold
    // 0.95 - 1.0: Smoke exit

    const titleProgress = Math.min(1, progress / 0.2)
    const exitProgress = Math.max(0, (progress - 0.9) / 0.1)

    return (
        <div className="relative h-full w-full flex flex-col justify-center items-center px-6 sm:px-10 lg:px-24 text-center overflow-hidden">
            {/* Cinematic Background Parallax Pan */}
            <div 
                className="absolute inset-0 z-0 pointer-events-none transition-transform duration-300 ease-out"
                style={{
                    transform: `scale(${1.1 - progress * 0.1}) translateX(${progress * 2}vw)`,
                    opacity: 0.4
                }}
            />

            {/* Section Title */}
            <div className="relative z-10 mb-16 sm:mb-24 mt-20 sm:mt-32 overflow-hidden text-center">
                <span className="text-[10px] uppercase tracking-[0.5em] text-cyan-400/40 font-medium block mb-6 animate-reveal-up"
                    style={{ opacity: titleProgress }}
                >
                    The Lifestyle
                </span>
                <h1 
                    className="text-6xl sm:text-8xl lg:text-9xl font-black tracking-tighter text-white uppercase leading-[0.8] transition-all duration-700"
                    style={{ 
                        opacity: titleProgress * (1 - exitProgress),
                        transform: `translateY(${(1 - titleProgress) * 40}px)`,
                        filter: `blur(${(1 - titleProgress) * 10}px)`
                    }}
                >
                    THE EXPERIENCE
                </h1>
            </div>

            {/* Interactive Experience Pillars */}
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-20 w-full max-w-7xl pt-10">
                {EXPERIENCE_PILLARS.map((pillar, i) => {
                    // Stagger calculation for pillars (starts at 0.2, finishes by 0.7)
                    const staggerStart = 0.2 + (i * 0.15)
                    const pillarProgress = Math.min(1, Math.max(0, (progress - staggerStart) / 0.3))
                    // Smoothstep easing
                    const easedPillar = pillarProgress * pillarProgress * (3 - 2 * pillarProgress)
                    
                    const pExit = Math.max(0, (progress - 0.85 - (i * 0.03)) / 0.1)

                    return (
                        <div 
                            key={pillar.title}
                            className="group relative"
                            style={{
                                opacity: easedPillar * (1 - pExit),
                                transform: `translateY(${(1 - easedPillar) * 30 + pExit * -40}px) scale(${0.98 + easedPillar * 0.02})`,
                                filter: `blur(${(1 - easedPillar) * 12 + pExit * 10}px)`
                            }}
                        >
                            <div className="flex flex-col items-center gap-6 group-hover:scale-[1.02] transition-transform duration-700">
                                <div className="text-2xl text-cyan-400 mb-2 opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700">
                                    {pillar.icon}
                                </div>
                                <h2 className="text-xl sm:text-2xl font-bold tracking-[0.15em] text-white uppercase group-hover:text-cyan-400 transition-colors duration-500">
                                    {pillar.title}
                                </h2>
                                <p className="text-sm sm:text-[15px] text-white/50 leading-relaxed font-light max-w-[280px] mx-auto group-hover:text-white/70 transition-colors duration-500">
                                    {pillar.description}
                                </p>
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Bottom Progress Pulse */}
            <div className="absolute bottom-12 flex items-center gap-10 opacity-30">
                <div className="h-[1px] w-24 bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />
                <span className="text-[10px] tracking-[0.4em] text-cyan-400 uppercase">Lifestyle 2026</span>
                <div className="h-[1px] w-24 bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />
            </div>
        </div>
    )
}
