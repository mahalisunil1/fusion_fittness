"use client"

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null)
  const pathname = usePathname()

  useEffect(() => {
    // Initialize Lenis
    const lenis = new Lenis({
      duration: 1.5,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(3, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.5,
      touchMultiplier: 1.2,
      infinite: false,
    })

    lenisRef.current = lenis

    // Synchronize Lenis with ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update)

    // GSAP Ticker synchronization
    const update = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(update)

    gsap.ticker.lagSmoothing(0)

    return () => {
      lenis.destroy()
      gsap.ticker.remove(update)
    }
  }, [])

  // Handle route changes
  useEffect(() => {
    if (lenisRef.current) {
      // Immediate reset to top on navigation to avoid stale scroll state
      lenisRef.current.scrollTo(0, { immediate: true })

      // Delay refresh slightly to allow DOM to settle
      const timeout = setTimeout(() => {
        ScrollTrigger.refresh()
      }, 100)

      return () => clearTimeout(timeout)
    }
  }, [pathname])

  return <>{children}</>
}
