"use client"

import { useEffect, useRef, useState } from "react"
import gsap from "gsap"

export default function ScrollToTop() {
    const [isVisible, setIsVisible] = useState(false)
    const buttonRef = useRef<HTMLButtonElement>(null)

    useEffect(() => {
        // Show button when page is scrolled down
        const toggleVisibility = () => {
            if (window.scrollY > 500) {
                setIsVisible(true)
            } else {
                setIsVisible(false)
            }
        }

        window.addEventListener("scroll", toggleVisibility)
        return () => window.removeEventListener("scroll", toggleVisibility)
    }, [])

    useEffect(() => {
        if (isVisible) {
            gsap.fromTo(buttonRef.current,
                { autoAlpha: 0, y: 20 },
                { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out" }
            )
        } else {
            gsap.to(buttonRef.current, {
                autoAlpha: 0,
                y: 20,
                duration: 0.4,
                ease: "power2.in"
            })
        }
    }, [isVisible])

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth",
        })
    }

    return (
        <button
            ref={buttonRef}
            onClick={scrollToTop}
            className="fixed bottom-8 right-8 z-[100] flex h-12 w-12 items-center justify-center rounded-full bg-white text-black opacity-0 shadow-[0_0_20px_rgba(255,255,255,0.3)] transition-transform hover:scale-110 hover:bg-neutral-200 active:scale-90 mix-blend-difference"
            aria-label="Scroll to top"
        >
            <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M12 19V5" />
                <path d="M5 12l7-7 7 7" />
            </svg>
        </button>
    )
}
