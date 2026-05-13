"use client"

import { useEffect, useRef } from "react"

/**
 * GrainOverlay
 * Creates a subtle, animated grain/noise texture across the entire screen
 * to elite cinematic aesthetic.
 */
export default function GrainOverlay() {
    const svgRef = useRef<SVGSVGElement>(null)

    return (
        <div className="pointer-events-none fixed inset-0 z-[9999] h-full w-full overflow-hidden opacity-[0.05] mix-blend-overlay">
            <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" ref={svgRef} className="h-full w-full">
                <filter id="noiseFilter">
                    <feTurbulence
                        type="fractalNoise"
                        baseFrequency="0.65"
                        numOctaves="3"
                        stitchTiles="stitch"
                    >
                        <animate
                            attributeName="seed"
                            from="0"
                            to="100"
                            dur="2s"
                            repeatCount="indefinite"
                        />
                    </feTurbulence>
                    <feColorMatrix type="saturate" values="0" />
                </filter>

                <rect width="100%" height="100%" filter="url(#noiseFilter)" />
            </svg>
        </div>
    )
}
