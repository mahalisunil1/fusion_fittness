import React from "react"
import Link from "next/link"
import BrandingAnimation from "./BrandingAnimation"

interface FooterProps {
    progress?: number
}

export default function Footer({ progress = 1 }: FooterProps) {
    // Cinematic entrance thresholds
    const entranceThreshold = 0.4
    const entranceP = Math.min(1, progress / entranceThreshold)
    const easedEntranceP = entranceP * entranceP * (3 - 2 * entranceP) // Smoothstep

    // Animation values
    const translateY = (1 - easedEntranceP) * 50
    const opacity = easedEntranceP
    const blur = (1 - easedEntranceP) * 10
    const scale = 0.98 + easedEntranceP * 0.02

    return (
        <div
            className="w-full h-full flex items-end justify-center pb-8 sm:pb-12 px-6 sm:px-10 lg:px-24 transition-all duration-300 ease-out z-10"
            style={{
                opacity: opacity,
                filter: `blur(${blur}px)`,
                transform: `translateY(${translateY}px) scale(${scale})`,
            }}
        >
            {/* Deep Landing Zone Shadow (Inner Shadow) */}
            <div className="absolute inset-x-0 bottom-0 h-[40vh] bg-gradient-to-t from-black/50 via-black/25 to-transparent pointer-events-none z-0" />

            {/* Main Glassmorph Container - HIGH CONTRAST */}
            <div className="w-full max-w-6xl rounded-[32px] sm:rounded-[40px] border border-white/20 bg-[#050505]/85 backdrop-blur-3xl p-8 sm:p-12 overflow-hidden relative shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] z-10 transition-shadow duration-500 hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.6)]">

                {/* Visual accents - Vibrant Highlights */}
                <div className="absolute top-0 left-1/4 w-32 h-[1px] bg-gradient-to-r from-transparent via-amber-500/40 to-transparent" />
                <div className="absolute top-0 right-1/4 w-48 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/60 to-transparent" />

                {/* Ambient Internal Glows - Optimized for Legibility */}
                <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-amber-500/15 rounded-full blur-[120px]" />
                <div className="absolute -top-24 -left-24 w-80 h-80 bg-cyan-500/10 rounded-full blur-[120px]" />

                <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 sm:gap-16">
                    {/* Brand Column */}
                    <div className="flex flex-col items-start gap-8">
                        <BrandingAnimation />
                        <p className="text-[13px] sm:text-[14px] text-white/80 font-medium leading-relaxed max-w-[260px] drop-shadow-sm">
                            Engineered for high-performance training and precision recovery. Build your legacy in a space designed for results.
                        </p>
                        <div className="flex items-center gap-5 mt-2">
                            {/* Improved Social Links */}
                            {[
                                { name: 'IG', color: 'group-hover:bg-pink-500' },
                                { name: 'TW', color: 'group-hover:bg-blue-400' },
                                { name: 'YT', color: 'group-hover:bg-red-500' }
                            ].map(soc => (
                                <div key={soc.name} className="w-9 h-9 rounded-full border border-white/20 bg-white/5 flex items-center justify-center hover:bg-white/15 transition-all duration-300 cursor-pointer group/soc">
                                    <div className={`w-1.5 h-1.5 rounded-full bg-white/60 transition-all duration-300 group-hover/soc:scale-150 ${soc.color}`} />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Navigation Columns - High Contrast Links */}
                    <div className="flex flex-col gap-8">
                        <h4 className="text-[11px] uppercase tracking-[0.5em] text-amber-500/90 font-black drop-shadow-md">Programs</h4>
                        <ul className="flex flex-col gap-4 text-[13px] sm:text-[14px] font-semibold">
                            {["Weight Training", "Crossfit", "Cardio", "Diet Plan"].map(item => (
                                <li key={item} className="text-white/90 hover:text-amber-400 transition-all duration-300 cursor-pointer flex items-center gap-3 group">
                                    <div className="w-1.5 h-[1px] bg-amber-500/0 group-hover:bg-amber-500 transition-all duration-300 group-hover:w-3" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="flex flex-col gap-8">
                        <h4 className="text-[11px] uppercase tracking-[0.5em] text-cyan-400/90 font-black drop-shadow-md">Company</h4>
                        <ul className="flex flex-col gap-4 text-[13px] sm:text-[14px] font-semibold">
                            {["Our Story", "Trainers", "Memberships", "Contact"].map(item => (
                                <li key={item} className="text-white/90 hover:text-cyan-400 transition-all duration-300 cursor-pointer flex items-center gap-3 group">
                                    <div className="w-1.5 h-[1px] bg-cyan-500/0 group-hover:bg-cyan-500 transition-all duration-300 group-hover:w-3" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* CTA Column - Newsletter */}
                    <div className="flex flex-col gap-8">
                        <h4 className="text-[11px] uppercase tracking-[0.5em] text-white/90 font-black drop-shadow-md">Stay Athletic</h4>
                        <div className="relative group">
                            <input
                                type="text"
                                placeholder="Athlete Email"
                                className="w-full bg-white/10 border border-white/20 rounded-full px-7 py-5 text-[14px] font-medium text-white focus:outline-none focus:border-amber-500/50 transition-all placeholder:text-white/40 shadow-inner"
                            />
                            <button className="absolute right-2 top-2 bottom-2 aspect-square rounded-full bg-white text-black flex items-center justify-center hover:bg-amber-400 active:scale-95 transition-all duration-300 shadow-xl group/btn">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="group-hover:translate-x-0.5 transition-transform">
                                    <path d="M5 12h14m-7-7 7 7-7 7" />
                                </svg>
                            </button>
                        </div>
                        <p className="text-[10px] text-white/50 uppercase tracking-[0.25em] leading-relaxed drop-shadow-sm font-bold">
                            Elite programming & performance <br /> updates sent weekly.
                        </p>
                    </div>
                </div>

                {/* Bottom Bar - Clear Legal text */}
                <div className="mt-16 pt-10 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-8 relative z-10">
                    <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.4em] text-white/40 font-bold drop-shadow-sm">
                        © 2026 FUSION FITNESS. ESTABLISHED FOR PEAK PERFORMANCE.
                    </p>
                    <div className="flex items-center gap-10 text-[10px] sm:text-[11px] uppercase tracking-[0.4em] text-white/40 font-bold">
                        <span className="hover:text-white transition-colors cursor-pointer drop-shadow-sm">Privacy</span>
                        <span className="hover:text-white transition-colors cursor-pointer drop-shadow-sm">Legal</span>
                    </div>
                </div>
            </div>
        </div>
    )
}
