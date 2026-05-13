"use client"

import React, { useState, useEffect } from "react"

// Helper: release overflow-hidden from parent once animation ends
const releaseOverflow = (e: React.AnimationEvent<HTMLElement>) => {
    const parent = e.currentTarget.parentElement
    if (parent) parent.style.overflow = 'visible'
}

interface Program {
    title: string
    tagline?: string
    description?: string
    image: string
}

interface ProgramsOverlayProps {
    programs: Program[]
    activeIndex: number
    progress: number
}

export default function ProgramsOverlay({ programs, activeIndex, progress }: ProgramsOverlayProps) {
    const activeProgram = programs[activeIndex]
    const [isMobile, setIsMobile] = useState(false)

    const lastProgressRef = React.useRef(progress);
    const [velocity, setVelocity] = useState(0);

    useEffect(() => {
        const diff = Math.abs(progress - lastProgressRef.current);
        // Simple smoothing for the velocity-based glow
        setVelocity(prev => prev * 0.8 + diff * 0.2);
        lastProgressRef.current = progress;
    }, [progress]);

    // Calculate glow intensity (velocity * multiplier, capped at 1.5 for extra bloom)
    const glowIntensity = Math.min(1.5, velocity * 400);

    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768)
        }
        checkMobile()
        window.addEventListener('resize', checkMobile)
        return () => window.removeEventListener('resize', checkMobile)
    }, [])

    return (
        <div className="relative h-full w-full flex flex-col justify-center items-start px-6 sm:px-10 lg:px-24 overflow-hidden">
            {/* Header Label - Fixed Position */}
            <div className="absolute top-28 left-6 sm:left-10 lg:left-24 overflow-hidden z-10">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-[1px] bg-amber-500/50" />
                    <span
                        className="text-[10px] uppercase tracking-[0.5em] text-amber-500/80 font-medium animate-reveal-up"
                        onAnimationEnd={releaseOverflow}
                    >
                        Our Disciplines
                    </span>
                </div>
            </div>

            {/* Content Container - Centered Vertically */}
            <div className="relative z-10 flex flex-col items-start gap-4 sm:gap-6 max-w-4xl pointer-events-none">
                {/* Title - Large Architectural Typography */}
                <div className="overflow-hidden py-2">
                    <h1
                        key={`title-${activeIndex}`}
                        className="text-6xl sm:text-8xl font-sans font-bold tracking-tightest leading-[0.82] text-white animate-reveal-up-slow drop-shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
                        onAnimationEnd={releaseOverflow}
                    >
                        {activeProgram?.title}
                    </h1>
                </div>

                {/* Description - Premium Reading Width with Smoky Word Reveal & Micro-interactions */}
                <div
                    className="max-w-2xl mt-2 sm:mt-4 group/desc relative"
                    onMouseMove={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        e.currentTarget.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
                        e.currentTarget.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
                    }}
                    style={{
                        ['--glow-color' as any]: 'rgba(255, 215, 0, 0.15)',
                    }}
                >
                    {/* Interactive Glow Overlay */}
                    <div className="absolute inset-0 pointer-events-none opacity-0 group-hover/desc:opacity-100 transition-opacity duration-500 blur-3xl z-0"
                        style={{
                            background: `radial-gradient(circle 120px at var(--mouse-x, 0px) var(--mouse-y, 0px), var(--glow-color), transparent)`,
                        }}
                    />

                    <p
                        key={`desc-${activeIndex}`}
                        className="text-lg sm:text-xl lg:text-2xl font-bold leading-tight text-white/90 flex flex-wrap gap-x-[0.3em] gap-y-[0.1em] relative z-10"
                    >
                        {activeProgram?.description?.split(" ").map((word, i, arr) => {
                            const wordCount = arr.length;

                            // 1. Entrance Phase (0.0 - 0.1): Cloud fades in
                            const entranceProgress = Math.min(1, progress / 0.1);

                            // 2. Deblur Phase (0.1 - 0.6): More generous reveal window
                            const deblurPhaseStart = 0.1;
                            const staggerSpan = 0.5;      
                            const individualSpan = 0.15;    // Slower, more perceptible sharpening

                            const deblurStartDelay = (i / wordCount) * staggerSpan;
                            const rawDeblurP = Math.min(1, Math.max(0, (progress - deblurPhaseStart - deblurStartDelay) / individualSpan));
                            // Smoothstep easing for organic sharpening
                            const deblurProgress = rawDeblurP * rawDeblurP * (3 - 2 * rawDeblurP);

                            // 4. Smoke Exit Phase (0.9 - 1.0): Delayed exit for reading stability
                            const exitPhaseStart = 0.9;
                            const exitSpan = 0.1;
                            const exitStaggerDelay = (i / wordCount) * 0.05;
                            const exitProgress = Math.min(1, Math.max(0, (progress - exitPhaseStart - exitStaggerDelay) / (exitSpan - 0.05)));

                            // Calculate final properties
                            // 0.2 base opacity -> 1.0 fully sharp
                            const wordRevealOpacity = 0.2 + (deblurProgress * 0.8);
                            const finalOpacity = entranceProgress * wordRevealOpacity * (1 - exitProgress);

                            // Blur: starts at 12px for better hint of text, goes to 0
                            const finalBlur = (1 - deblurProgress) * 12 + (exitProgress * 10);
                            // Y: subtler movement for stability
                            const finalY = (1 - entranceProgress) * 10 + (1 - deblurProgress) * 4 - (exitProgress * 25);
                            const finalScale = (0.99 + (deblurProgress * 0.01)) * (1 + exitProgress * 0.01);

                            return (
                                <span
                                    key={i}
                                    className="inline-block will-change-[transform,opacity,filter] hover:scale-110 hover:text-amber-200 transition-all duration-300 cursor-default"
                                    style={{
                                        opacity: finalOpacity,
                                        filter: `blur(${finalBlur}px)`,
                                        transform: `translateY(${finalY}px) scale(${finalScale})`,
                                    }}
                                >
                                    {word}
                                </span>
                            );
                        })}
                    </p>
                </div>
            </div>

            {/* Custom Progressive Navigation Bar */}
            <div className={`absolute bottom-16 left-6 right-6 sm:left-10 sm:right-10 lg:left-24 lg:right-24 flex items-end z-10 ${isMobile ? 'justify-center gap-2' : 'flex-nowrap gap-3 sm:gap-6'}`}>
                {programs.map((item, index) => {
                    let fillScale = 0
                    if (index < activeIndex) fillScale = 1
                    else if (index === activeIndex) fillScale = progress
                    else fillScale = 0

                    const isActive = index === activeIndex

                    if (isMobile) {
                        return (
                            <div key={item.title} className="flex flex-col items-center">
                                <div
                                    className={`relative transition-all duration-500 ease-in-out overflow-hidden bg-white/10 rounded-full ${isActive ? 'w-32 h-[1px]' : 'w-1.5 h-1.5 bg-white/20'}`}
                                >
                                    {isActive && (
                                        <div
                                            className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 origin-left transition-transform duration-100 ease-out shadow-[0_0_15px_rgba(6,182,212,0.5)]"
                                            style={{
                                                transform: `scaleX(${fillScale})`,
                                                width: '100%',
                                                filter: `brightness(${1 + glowIntensity}) drop-shadow(0 0 ${glowIntensity * 10}px #06b6d4)`
                                            }}
                                        />
                                    )}
                                </div>
                                {isActive && (
                                    <p className="absolute -bottom-6 text-[8px] uppercase tracking-[0.2em] text-cyan-400/80 animate-fade-in whitespace-nowrap">
                                        {item.title}
                                    </p>
                                )}
                            </div>
                        )
                    }

                    return (
                        <div key={item.title} className={`flex-1 transition-all duration-700 ease-in-out ${isActive ? 'flex-[2.5]' : 'flex-1'}`}>
                            {/* Visual Progress Bar - Minimalist Line */}
                            <div className="relative h-[1px] w-full bg-white/10 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 origin-left transition-transform duration-100 ease-out"
                                    style={{
                                        transform: `scaleX(${fillScale})`,
                                        width: '100%',
                                        filter: `brightness(${1 + glowIntensity}) drop-shadow(0 0 ${glowIntensity * 8}px #06b6d4)`
                                    }}
                                />
                            </div>

                            {/* Label & Index */}
                            <div className="mt-4 flex flex-col gap-1.5 overflow-hidden">
                                <div className="flex items-center gap-2">
                                    <span className={`text-[9px] tabular-nums tracking-widest transition-colors duration-500 ${isActive ? "text-cyan-400" : "text-white/30"}`}
                                        style={{
                                            textShadow: isActive ? `0 0 ${glowIntensity * 50}px rgba(6,182,212,0.5)` : 'none'
                                        }}
                                    >
                                        {String(index + 1).padStart(2, '0')}
                                    </span>
                                    {isActive && (
                                        <div className="h-[1px] flex-1 bg-cyan-500/30 animate-scale-x-reveal" />
                                    )}
                                </div>
                                <p className={`truncate text-[10px] sm:text-[11px] uppercase tracking-[0.2em] transition-all duration-500 ${isActive ? "text-white/80 opacity-100 translate-x-0" : "text-white/10 opacity-0 -translate-x-4"}`}>
                                    {item.title}
                                </p>
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Mobile Title Backdrop (Subtle) */}
            <div className="absolute inset-0 z-0 pointer-events-none opacity-5 select-none sm:opacity-[0.03]">
                <h1 className="text-[20vw] absolute bottom-0 left-0 -mb-10 -ml-10 whitespace-nowrap font-bold">
                    {activeProgram?.title.toUpperCase()}
                </h1>
            </div>
        </div>
    )
}
