import React from "react"
import BrandingAnimation from "./BrandingAnimation"

interface FooterProps {
    progress?: number
}

export default function Footer({ progress = 1 }: FooterProps) {
    const entranceThreshold = 0.4
    const entranceP = Math.min(1, progress / entranceThreshold)
    const easedEntranceP = entranceP * entranceP * (3 - 2 * entranceP)

    const translateY = (1 - easedEntranceP) * 50
    const opacity = easedEntranceP
    const blur = (1 - easedEntranceP) * 10
    const scale = 0.98 + easedEntranceP * 0.02

    return (
        /* Outer: full viewport, centred, with scroll safety */
        <div
            className="w-full h-full flex items-center justify-center px-3 sm:px-8 lg:px-24 overflow-y-auto py-4 sm:py-6"
            style={{
                opacity,
                filter: `blur(${blur}px)`,
                transform: `translateY(${translateY}px) scale(${scale})`,
            }}
        >
            {/* Deep Landing Zone Shadow */}
            <div className="absolute inset-x-0 bottom-0 h-[40vh] bg-gradient-to-t from-black/50 via-black/25 to-transparent pointer-events-none z-0" />

            {/* Glass card */}
            <div className="w-full max-w-6xl rounded-2xl sm:rounded-[40px] border border-white/20 bg-[#050505]/85 backdrop-blur-3xl overflow-hidden relative shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] z-10">

                {/* Accent lines */}
                <div className="absolute top-0 left-1/4 w-32 h-[1px] bg-gradient-to-r from-transparent via-amber-500/40 to-transparent" />
                <div className="absolute top-0 right-1/4 w-48 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/60 to-transparent" />

                {/* Glows */}
                <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-amber-500/15 rounded-full blur-[120px] pointer-events-none" />
                <div className="absolute -top-24 -left-24 w-80 h-80 bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />

                {/* ─── CARD BODY ────────────────────────────────────────── */}
                <div className="relative z-10 p-4 sm:p-8 lg:p-12">

                    {/* ── ROW 1 (mobile): Brand left | Newsletter right ── */}
                    {/* ── ROW 1 (desktop): 4-col grid ──────────────────── */}
                    <div className="hidden lg:grid lg:grid-cols-4 lg:gap-12">
                        {/* Brand */}
                        <BrandCol />
                        {/* Programs */}
                        <NavCol title="Programs" color="text-amber-500/90" hoverColor="hover:text-amber-400" dotColor="group-hover:bg-amber-500" items={["Weight Training", "Crossfit", "Cardio", "Diet Plan"]} />
                        {/* Company */}
                        <NavCol title="Company" color="text-cyan-400/90" hoverColor="hover:text-cyan-400" dotColor="group-hover:bg-cyan-500" items={["Our Story", "Trainers", "Memberships", "Contact"]} />
                        {/* Newsletter */}
                        <NewsletterCol />
                    </div>

                    {/* ── MOBILE LAYOUT ────────────────────────────────── */}
                    <div className="lg:hidden flex flex-col gap-4">

                        {/* Top row: brand + newsletter side by side */}
                        <div className="flex gap-4 items-start">
                            {/* Brand — compact */}
                            <div className="flex-1 flex flex-col gap-2">
                                <BrandingAnimation />
                                <p className="text-[11px] text-white/65 font-medium leading-relaxed">
                                    Engineered for high-performance training. Build your legacy.
                                </p>
                                <div className="flex items-center gap-3 mt-0.5">
                                    {[
                                        { name: 'IG', color: 'group-hover/soc:bg-pink-500' },
                                        { name: 'TW', color: 'group-hover/soc:bg-blue-400' },
                                        { name: 'YT', color: 'group-hover/soc:bg-red-500' }
                                    ].map(soc => (
                                        <div key={soc.name} className="w-7 h-7 rounded-full border border-white/20 bg-white/5 flex items-center justify-center hover:bg-white/15 transition-all duration-300 cursor-pointer group/soc">
                                            <div className={`w-1 h-1 rounded-full bg-white/60 transition-all duration-300 group-hover/soc:scale-150 ${soc.color}`} />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Newsletter — compact */}
                            <div className="flex-1 flex flex-col gap-2">
                                <h4 className="text-[9px] uppercase tracking-[0.4em] text-white/80 font-black">Stay Athletic</h4>
                                <div className="relative">
                                    <input
                                        type="email"
                                        placeholder="Your email"
                                        className="w-full bg-white/10 border border-white/20 rounded-full pl-4 pr-9 py-2.5 text-[12px] font-medium text-white focus:outline-none focus:border-amber-500/50 transition-all placeholder:text-white/35"
                                    />
                                    <button className="absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white text-black flex items-center justify-center hover:bg-amber-400 active:scale-95 transition-all duration-300 shadow-lg">
                                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M5 12h14m-7-7 7 7-7 7" />
                                        </svg>
                                    </button>
                                </div>
                                <p className="text-[9px] text-white/40 uppercase tracking-[0.15em] leading-relaxed font-bold">
                                    Elite updates weekly.
                                </p>
                            </div>
                        </div>

                        {/* Divider */}
                        <div className="h-[1px] bg-white/10" />

                        {/* Nav row: programs + company side by side */}
                        <div className="grid grid-cols-2 gap-x-4">
                            <MobileNavCol title="Programs" color="text-amber-500/90" hoverColor="hover:text-amber-400" items={["Weight Training", "Crossfit", "Cardio", "Diet Plan"]} />
                            <MobileNavCol title="Company" color="text-cyan-400/90" hoverColor="hover:text-cyan-400" items={["Our Story", "Trainers", "Memberships", "Contact"]} />
                        </div>
                    </div>

                    {/* ── BOTTOM BAR ───────────────────────────────────── */}
                    <div className="mt-4 sm:mt-10 pt-3 sm:pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-2 sm:gap-4">
                        <p className="text-[8px] sm:text-[10px] uppercase tracking-[0.25em] sm:tracking-[0.4em] text-white/35 font-bold text-center sm:text-left">
                            © 2026 FUSION FITNESS. ESTABLISHED FOR PEAK PERFORMANCE.
                        </p>
                        <div className="flex items-center gap-5 sm:gap-10 text-[8px] sm:text-[10px] uppercase tracking-[0.25em] sm:tracking-[0.4em] text-white/35 font-bold">
                            <span className="hover:text-white transition-colors cursor-pointer">Privacy</span>
                            <span className="hover:text-white transition-colors cursor-pointer">Legal</span>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    )
}

/* ─── Sub-components ───────────────────────────────────────── */

function BrandCol() {
    return (
        <div className="flex flex-col items-start gap-6">
            <BrandingAnimation />
            <p className="text-[13px] text-white/75 font-medium leading-relaxed max-w-[260px]">
                Engineered for high-performance training and precision recovery. Build your legacy in a space designed for results.
            </p>
            <div className="flex items-center gap-4">
                {[
                    { name: 'IG', color: 'group-hover/soc:bg-pink-500' },
                    { name: 'TW', color: 'group-hover/soc:bg-blue-400' },
                    { name: 'YT', color: 'group-hover/soc:bg-red-500' }
                ].map(soc => (
                    <div key={soc.name} className="w-9 h-9 rounded-full border border-white/20 bg-white/5 flex items-center justify-center hover:bg-white/15 transition-all duration-300 cursor-pointer group/soc">
                        <div className={`w-1.5 h-1.5 rounded-full bg-white/60 transition-all duration-300 group-hover/soc:scale-150 ${soc.color}`} />
                    </div>
                ))}
            </div>
        </div>
    )
}

function NavCol({ title, color, hoverColor, dotColor, items }: { title: string; color: string; hoverColor: string; dotColor: string; items: string[] }) {
    return (
        <div className="flex flex-col gap-6">
            <h4 className={`text-[11px] uppercase tracking-[0.5em] ${color} font-black`}>{title}</h4>
            <ul className="flex flex-col gap-4 text-[13px] font-semibold">
                {items.map(item => (
                    <li key={item} className={`text-white/85 ${hoverColor} transition-all duration-300 cursor-pointer flex items-center gap-3 group`}>
                        <div className={`w-1.5 h-[1px] bg-transparent ${dotColor} transition-all duration-300 group-hover:w-3 shrink-0`} />
                        {item}
                    </li>
                ))}
            </ul>
        </div>
    )
}

function NewsletterCol() {
    return (
        <div className="flex flex-col gap-6">
            <h4 className="text-[11px] uppercase tracking-[0.5em] text-white/90 font-black">Stay Athletic</h4>
            <div className="relative">
                <input
                    type="email"
                    placeholder="Athlete Email"
                    className="w-full bg-white/10 border border-white/20 rounded-full px-7 py-4 text-[14px] font-medium text-white focus:outline-none focus:border-amber-500/50 transition-all placeholder:text-white/40 shadow-inner"
                />
                <button className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white text-black flex items-center justify-center hover:bg-amber-400 active:scale-95 transition-all duration-300 shadow-xl group/btn">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="group-hover/btn:translate-x-0.5 transition-transform">
                        <path d="M5 12h14m-7-7 7 7-7 7" />
                    </svg>
                </button>
            </div>
            <p className="text-[10px] text-white/45 uppercase tracking-[0.2em] leading-relaxed font-bold">
                Elite programming &amp; performance<br />updates sent weekly.
            </p>
        </div>
    )
}

function MobileNavCol({ title, color, hoverColor, items }: { title: string; color: string; hoverColor: string; items: string[] }) {
    return (
        <div className="flex flex-col gap-2.5">
            <h4 className={`text-[9px] uppercase tracking-[0.35em] ${color} font-black`}>{title}</h4>
            <ul className="flex flex-col gap-2 text-[11px] font-semibold">
                {items.map(item => (
                    <li key={item} className={`text-white/80 ${hoverColor} transition-colors duration-300 cursor-pointer`}>
                        {item}
                    </li>
                ))}
            </ul>
        </div>
    )
}
