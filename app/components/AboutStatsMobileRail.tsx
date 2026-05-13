"use client"

import React, { useRef, useMemo } from "react"

interface AboutStatsMobileRailProps {
    progress: number
    activeMembersRef: React.RefObject<HTMLDivElement | null>
    trainersRef: React.RefObject<HTMLDivElement | null>
    transformationsRef: React.RefObject<HTMLDivElement | null>
}

export default function AboutStatsMobileRail({ 
    progress, 
    activeMembersRef, 
    trainersRef, 
    transformationsRef 
}: AboutStatsMobileRailProps) {
    const railRef = useRef<HTMLDivElement>(null)
    const containerRef = useRef<HTMLDivElement>(null)

    // Precise Cinematic Phases
    // Reveal Phase: 0.0 -> 0.5 (Y Rise & Fade)
    // Glide Phase: 0.5 -> 1.0 (Horizontal Glide)
    
    // Smooth easing function for reveal (ease-out-quint style)
    const t = Math.min(1, progress / 0.5)
    const revealProgress = 1 - Math.pow(1 - t, 4) // Ease out quartic
    
    // Explicit Glide Logic (Starts only after reveal is complete)
    const glideProgress = progress > 0.5 ? (progress - 0.5) / 0.5 : 0

    // Cinematic Reveal Styles
    const opacity = revealProgress
    const translateY = 100 * (1 - revealProgress) // Deeper rise
    const blur = 20 * (1 - revealProgress)        // More focus depth
    const scale = 0.85 + (0.15 * revealProgress)   // More dramatic scale-up

    // Calculate horizontal translation based on glideProgress
    const translateX = useMemo(() => {
        if (!railRef.current || !containerRef.current) return 0
        const railWidth = railRef.current.scrollWidth
        const containerWidth = containerRef.current.clientWidth
        const maxScroll = Math.max(0, railWidth - containerWidth)
        return -maxScroll * glideProgress
    }, [glideProgress])

    return (
        <div 
            ref={containerRef}
            className="flex lg:hidden overflow-hidden mt-12 w-full no-scrollbar px-6 will-change-transform"
            style={{ 
                opacity,
                // Only apply blur if it's significant to save GPU cycles
                filter: blur > 0.5 ? `blur(${blur}px)` : 'none',
                transform: `translateY(${translateY}px) scale(${scale})`,
                willChange: "transform, opacity"
            }}
        >
            <div 
                ref={railRef}
                className="flex gap-6 will-change-transform py-6"
                style={{ transform: `translateX(${translateX}px)` }}
            >
                <div className="stat-tile flex-shrink-0 !w-[170px] bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 flex flex-col justify-center">
                    <div className="stat-number active-members-glow" ref={activeMembersRef}>0</div>
                    <div className="stat-label">Active Members</div>
                </div>
                <div className="stat-tile flex-shrink-0 !w-[170px] bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 flex flex-col justify-center">
                    <div className="stat-number trainers-glow" ref={trainersRef}>0</div>
                    <div className="stat-label">Certified Trainers</div>
                </div>
                <div className="stat-tile flex-shrink-0 !w-[170px] bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 flex flex-col justify-center">
                    <div className="stat-number transformations-glow" ref={transformationsRef}>0</div>
                    <div className="stat-label">Success Stories</div>
                </div>
                
                {/* Spacer to allow scrolling past the last tile */}
                <div className="min-w-[150px] flex items-center justify-center">
                    <div className="flex flex-col items-center gap-2 opacity-20">
                        <div className="h-[1px] w-12 bg-white" />
                        <span className="text-[8px] tracking-[0.3em] uppercase">Fusion</span>
                    </div>
                </div>
            </div>
        </div>
    )
}
