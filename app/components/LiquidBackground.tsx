"use client"

import { usePathname } from "next/navigation"

export default function LiquidBackground() {
    const pathname = usePathname()

    // Don't show on Home page as it has its own ScrollStory background OR show if needed back in
    // For now we keep it simple - let's allow it in sub-sections if integrated manually
    // if (pathname === "/") return null

    return (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
            {/* Premium Deep/Rich Orbs - Increased Opacity & Saturation */}
            <div
                className="absolute w-[720px] h-[720px] rounded-full bg-[#a8c0ff] top-[-260px] left-[-220px] mix-blend-multiply animate-pulse"
                style={{ filter: "blur(90px)", opacity: 0.3 }}
            />
            <div
                className="absolute w-[600px] h-[600px] rounded-full bg-[#e2e2e2] bottom-[-220px] right-[-180px] mix-blend-overlay animate-bounce"
                style={{ filter: "blur(80px)", opacity: 0.4, animationDuration: '8s' }}
            />
            <div
                className="absolute w-[500px] h-[500px] rounded-full bg-[#cfd9df] top-[22%] right-[16%] mix-blend-multiply"
                style={{ filter: "blur(75px)", opacity: 0.3 }}
            />
            <div
                className="absolute w-[380px] h-[380px] rounded-full bg-[#d7d2cc] bottom-[16%] left-[6%] mix-blend-overlay"
                style={{ filter: "blur(70px)", opacity: 0.4 }}
            />
            <div
                className="absolute w-[300px] h-[300px] rounded-full bg-[#accbee] top-[58%] left-[36%] mix-blend-multiply"
                style={{ filter: "blur(65px)", opacity: 0.3 }}
            />

            {/* Extra depth layers */}
            <div
                className="absolute w-[240px] h-[240px] rounded-full bg-[#e6e9f0] top-[10%] left-[55%] mix-blend-overlay"
                style={{ filter: "blur(50px)", opacity: 0.5 }}
            />
            <div
                className="absolute w-[200px] h-[200px] rounded-full bg-[#dad4ec] bottom-[30%] right-[25%] mix-blend-multiply"
                style={{ filter: "blur(45px)", opacity: 0.4 }}
            />

            {/* Subtle sheen bands */}
            <div
                className="absolute inset-x-0 top-[18%] h-[180px] opacity-25"
                style={{
                    background:
                        "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.9) 45%, rgba(255,255,255,0) 100%)",
                    filter: "blur(30px)",
                    mixBlendMode: "overlay"
                }}
            />
        </div>
    )
}
