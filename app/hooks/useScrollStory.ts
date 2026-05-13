"use client"

import { useLayoutEffect } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

export function useScrollStory(
    wrapper: React.RefObject<HTMLDivElement | null>,
    progressRef?: React.RefObject<HTMLDivElement | null>,
    progressTextRef?: React.RefObject<HTMLSpanElement | null>
) {
    useLayoutEffect(() => {
        if (!wrapper.current) return

        let cleanupSnap: (() => void) | null = null

        const ctx = gsap.context(() => {
            const sections = gsap.utils.toArray<HTMLElement>(".story-panel")

            gsap.set(sections, {
                position: "absolute",
                inset: 0,
                opacity: 0,
            })
            gsap.set(sections[0], { opacity: 1 })

            const tl = gsap.timeline()
            let cursor = 0
            const minSectionTime = 0.2
            const sectionPadding = 0.35
            const snapPadding = 0.18
            let heroSectionStart = 0
            let heroSectionEnd = 0
            let featuresSectionStart = 0
            let featuresSectionEnd = 0
            let trainersSectionStart = 0
            let trainersSectionEnd = 0
            let trainersSnapPoints: number[] = []

            const addHeroTimeline = (timeline: gsap.core.Timeline, section: HTMLElement) => {
                const heroWords = section.querySelectorAll(".hero-word")
                const quoteWords = section.querySelectorAll(".quote_word")
                const secondaryWords = section.querySelectorAll(".secondary_quote_word")
                const ScrollElement = section.querySelectorAll(".scroll-element")
                const ScrollDown = section.querySelectorAll(".scroll-down")
                // Check if reduced motion is preferred (simplification via variable/prop not passed here but logic exists in main function)
                const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
                if (prefersReduced) {
                    gsap.set(
                        [heroWords, quoteWords, secondaryWords, ScrollElement, ScrollDown],
                        { clearProps: "opacity,transform,filter" }
                    )
                    return
                }

                timeline
                    .fromTo(
                        heroWords,
                        { y: 0, skewX: 0 },
                        {
                            y: -270,
                            skewX: 5,
                            duration: 3,
                            stagger: 0.05,
                            ease: "power2.out",
                            immediateRender: false,
                        },
                        0
                    )
                    .fromTo(
                        quoteWords,
                        { y: 0 },
                        {
                            y: -140,
                            duration: 1,
                            stagger: 0.05,
                            ease: "power2.out",
                            immediateRender: false,
                        },
                        0.8
                    )
                    .fromTo(
                        secondaryWords,
                        { y: 0 },
                        {
                            y: -105,
                            duration: 1,
                            stagger: 0.05,
                            ease: "power2.out",
                            immediateRender: false,
                        },
                        "<"
                    )
                    .fromTo(
                        ScrollElement,
                        { y: 0 },
                        {
                            y: 100,
                            duration: 2,
                            stagger: 0.1,
                            ease: "power2.out",
                            immediateRender: false,
                        },
                        "<"
                    )
                    .fromTo(
                        ScrollDown,
                        { x: 0 },
                        {
                            x: 200,
                            duration: 2,
                            stagger: 0.1,
                            ease: "power2.out",
                            immediateRender: false,
                        },
                        "<"
                    )
            }

            const addFeaturesTimeline = (timeline: gsap.core.Timeline, section: HTMLElement) => {
                const counters = section.querySelectorAll<HTMLElement>(".about-counter")
                const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
                if (prefersReduced) {
                    gsap.set(section.querySelectorAll("*"), { clearProps: "opacity,transform,filter" })
                    counters.forEach(el => {
                        const target = Number(el.dataset.target || "0")
                        el.textContent = `${target}`
                    })
                    return
                }
                gsap.set(section.querySelectorAll(".about-divider"), {
                    scaleX: 0,
                    transformOrigin: "left center",
                })
                gsap.set(section.querySelectorAll(".about-sheen"), {
                    opacity: 0,
                })
                timeline.from(
                    section.querySelectorAll(".about-desc-word"),
                    {
                        y: 50,
                        opacity: 0,
                        duration: 1,
                        stagger: 0.08,
                        ease: "power4.out",
                    },
                ).fromTo(
                    section.querySelectorAll(".about-title"),
                    { letterSpacing: "0.06em" },
                    { letterSpacing: "0.02em", duration: 1.2, ease: "power3.out" },
                    0.1
                ).from(
                    section.querySelectorAll(".about-title-word"),
                    {
                        y: 50,
                        opacity: 0,
                        duration: 1,
                        stagger: 0.12,
                        ease: "power4.out",
                    },
                ).from(
                    ".about-meta-desc",
                    {
                        x: -120,
                        opacity: 0,
                        duration: 1,
                        ease: "power4.out",
                    }
                ).from(
                    section.querySelectorAll(".about-glass"),
                    {
                        y: 24,
                        opacity: 0,
                        scale: 0.98,
                        filter: "blur(8px)",
                        duration: 1,
                        ease: "power4.out",
                    },
                ).from(
                    section.querySelectorAll(".about-label"),
                    {
                        y: 8,
                        opacity: 0,
                        duration: 0.6,
                        stagger: 0.08,
                        ease: "power3.out",
                    },
                    "-=0.6"
                ).to(
                    section.querySelectorAll(".about-divider"),
                    {
                        scaleX: 1,
                        duration: 0.6,
                        stagger: 0.1,
                        ease: "power3.out",
                    },
                    "-=0.5"
                ).to(
                    counters,
                    {
                        duration: 1.6,
                        ease: "power2.out",
                        onStart: () => {
                            counters.forEach(el => {
                                const target = Number(el.dataset.target || "0")
                                const obj = { value: 0 }
                                gsap.to(obj, {
                                    value: target,
                                    duration: 1.6,
                                    ease: "power2.out",
                                    onUpdate: () => {
                                        el.textContent = `${Math.round(obj.value)}`
                                    },
                                })
                            })
                        },
                    },
                    "-=1.2"
                )

                gsap.to(section.querySelectorAll(".about-glass"), {
                    y: -4,
                    repeat: -1,
                    yoyo: true,
                    duration: 4,
                    ease: "sine.inOut",
                })
            }

            const addProgramsTimeline = (timeline: gsap.core.Timeline, section: HTMLElement) => {
                const rail = section.querySelector<HTMLElement>(".program-rail")
                const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
                if (prefersReduced) {
                    gsap.set(section.querySelectorAll("*"), { clearProps: "opacity,transform,filter" })
                    return
                }
                timeline
                    .from(section.querySelectorAll(".programs-kicker"), {
                        y: 16,
                        opacity: 0,
                        duration: 0.6,
                        ease: "power3.out",
                    })
                    .from(
                        section.querySelectorAll(".programs-title-word"),
                        {
                            y: 60,
                            opacity: 0,
                            duration: 0.8,
                            stagger: 0.08,
                            ease: "power4.out",
                        },
                        "-=0.2"
                    )
                    .from(
                        section.querySelectorAll(".programs-desc, .programs-meta"),
                        {
                            y: 18,
                            opacity: 0,
                            duration: 0.7,
                            ease: "power3.out",
                        },
                        "-=0.3"
                    )
                    .from(
                        section.querySelectorAll(".programs-card"),
                        {
                            y: 24,
                            opacity: 0,
                            scale: 0.98,
                            duration: 0.7,
                            stagger: 0.12,
                            ease: "power3.out",
                        },
                        "+=0.1"
                    )
                    .from(
                        section.querySelectorAll(".programs-chip"),
                        {
                            opacity: 0,
                            duration: 0.4,
                            stagger: 0.08,
                            ease: "power2.out",
                        },
                        "-=0.4"
                    )
                    .from(
                        section.querySelectorAll(".programs-line"),
                        {
                            y: 10,
                            opacity: 0,
                            duration: 0.5,
                            stagger: 0.1,
                            ease: "power2.out",
                        },
                        "-=0.3"
                    )

                if (rail) {
                    const container = section.querySelector<HTMLElement>(".program-cards")
                    timeline.to(
                        rail,
                        {
                            x: () => {
                                const max = rail.scrollWidth - (container?.clientWidth ?? rail.clientWidth)
                                return max > 0 ? -max : 0
                            },
                            ease: "none",
                            duration: 1,
                        },
                        "+=0.2"
                    )
                    timeline.fromTo(
                        section.querySelectorAll(".programs-indicator"),
                        { opacity: 0, y: 6 },
                        { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
                        "+=0.1"
                    )
                }
            }

            const addProgramsPseudoTimeline = (timeline: gsap.core.Timeline, section: HTMLElement) => {
                const activeText = section.querySelector<HTMLElement>(".programs-pseudo-active")
                const overlay = section.querySelector<HTMLElement>(".programs-pseudo-overlay")
                const bars = Array.from(section.querySelectorAll<HTMLElement>(".programs-pseudo-bar"))
                const fills = bars
                    .map(bar => bar.querySelector<HTMLElement>(".programs-pseudo-bar-fill"))
                    .filter((el): el is HTMLElement => Boolean(el))

                if (bars.length === 0) return

                gsap.set(fills, { scaleX: 0, transformOrigin: "left center" })

                bars.forEach((bar, index) => {
                    const fill = bar.querySelector<HTMLElement>(".programs-pseudo-bar-fill")
                    const image = bar.dataset.bg || ""
                    const title = bar.dataset.title || ""
                    const number = String(index + 1).padStart(2, "0")
                    const position = index === 0 ? 0 : ">"
                    if (image) {
                        timeline.call(
                            () => {
                                window.dispatchEvent(
                                    new CustomEvent("programs-bg", { detail: { index } })
                                )
                            },
                            [],
                            position
                        )
                    }
                    if (overlay) {
                        timeline.fromTo(
                            overlay,
                            { opacity: 0.55 },
                            { opacity: 0.75, duration: 0.3, ease: "power2.out" },
                            position
                        )
                        timeline.to(
                            overlay,
                            { opacity: 0.6, duration: 0.5, ease: "power2.out" },
                            "<+0.2"
                        )
                    }
                    if (activeText && title) {
                        timeline.to(
                            activeText,
                            { opacity: 0, duration: 0.25, ease: "power2.out" },
                            position
                        )
                        timeline.set(
                            activeText,
                            { textContent: `${number} ${title}` },
                            ">-0.05"
                        )
                        timeline.to(
                            activeText,
                            { opacity: 1, duration: 0.35, ease: "power2.out" },
                            "<+0.02"
                        )
                    }
                    if (fill) {
                        timeline.to(
                            fill,
                            { scaleX: 1, duration: 1.2, ease: "none" },
                            "<"
                        )
                    }
                })
            }

            const addTrainersTimeline = (timeline: gsap.core.Timeline, section: HTMLElement) => {
                const drawer = section.querySelector<HTMLElement>(".trainers-drawer")
                const header = section.querySelector<HTMLElement>(".trainers-drawer-header")
                const bg = section.querySelector<HTMLElement>(".trainers-bg")
                const glow = section.querySelector<HTMLElement>(".trainer-glow")
                const items = Array.from(section.querySelectorAll<HTMLElement>(".trainer-item"))
                const contents = items
                    .map(item => item.querySelector<HTMLElement>(".trainer-content"))
                    .filter((el): el is HTMLElement => Boolean(el))
                const contentChildren = contents.map(content =>
                    Array.from(content.querySelectorAll<HTMLElement>(":scope > *"))
                )
                const ids = items
                    .map(item => item.querySelector<HTMLElement>(".trainer-id"))
                    .filter((el): el is HTMLElement => Boolean(el))
                const photos = items
                    .map(item => item.querySelector<HTMLElement>(".trainer-photo"))
                    .filter((el): el is HTMLElement => Boolean(el))
                const separators = items
                    .map(item => item.querySelector<HTMLElement>(".trainer-separator"))
                    .filter((el): el is HTMLElement => Boolean(el))
                const wrapperEl = wrapper.current
                const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches

                if (prefersReduced) {
                    gsap.set(section.querySelectorAll("*"), { clearProps: "opacity,transform,filter" })
                    if (drawer) {
                        gsap.set(drawer, { xPercent: 0, opacity: 1 })
                    }
                    return
                }
                if (!drawer || !wrapperEl) return
                const navRoot = document.querySelector<HTMLElement>(".nav-root")
                const navLinks = document.querySelector<HTMLElement>(".nav-links")
                const navActions = document.querySelector<HTMLElement>(".nav-actions")
                const navInner = document.querySelector<HTMLElement>(".nav-inner")
                if (navRoot && navLinks && navActions) {
                    gsap.set([navLinks, navActions], { opacity: 1, pointerEvents: "auto" })
                }
                items.forEach(item => item.setAttribute("open", "true"))
                if (items.length > 0) {
                    const stepCount = Math.max(1, items.length - 1)
                    const stepSize = 1 / stepCount
                    trainersSnapPoints = items.map((_, index) => index * stepSize)
                }
                contents.forEach((content, index) => {
                    gsap.set(content, { overflow: "hidden" })
                    if (index === 0) {
                        gsap.set(content, { height: "auto", opacity: 1, pointerEvents: "auto" })
                        gsap.set(contentChildren[index], { opacity: 1, y: 0 })
                    } else {
                        gsap.set(content, { height: 0, opacity: 0, pointerEvents: "none" })
                        gsap.set(contentChildren[index], { opacity: 0, y: 14 })
                    }
                })
                separators.forEach((sep, index) => {
                    gsap.set(sep, { transformOrigin: "left center" })
                    if (index === 0) {
                        gsap.set(sep, { opacity: 0.9, scaleX: 1 })
                    } else {
                        gsap.set(sep, { opacity: 0.35, scaleX: 0.7 })
                    }
                })
                ids.forEach((idEl, index) => {
                    gsap.set(idEl, {
                        opacity: index === 0 ? 1 : 0.5,
                        scale: index === 0 ? 1.08 : 1,
                        color: index === 0 ? "#ffffff" : "rgba(255,255,255,0.5)",
                    })
                })
                photos.forEach((photo, index) => {
                    gsap.set(photo, {
                        scale: index === 0 ? 1.03 : 1,
                        filter: index === 0 ? "brightness(1.05)" : "brightness(0.9)",
                    })
                })
                gsap.set(drawer, { xPercent: 100 })
                if (navRoot && navLinks && navActions && navInner) {

                    timeline.to(
                        navRoot,
                        {
                            width: 220,
                            paddingLeft: 20,
                            paddingRight: 2,
                            borderRadius: 999,
                            duration: 2,
                            ease: "back.out",
                            y: -200,
                        },
                        ">"
                    )
                }
                if (bg) {
                    timeline.to(bg, { y: -20, duration: 1.5, ease: "none" }, 0)
                }
                if (glow) {
                    gsap.to(glow, { opacity: 0.8, duration: 2.4, repeat: -1, yoyo: true, ease: "sine.inOut" })
                }
                timeline.fromTo(
                    drawer,
                    { xPercent: 100, opacity: 0.9 },
                    { xPercent: 0, opacity: 1, duration: 1.5, ease: "power3.out" }
                )
                timeline.fromTo(
                    [header, ...Array.from(items)],
                    { opacity: 0, y: 16 },
                    { opacity: 1, y: 0, duration: 2, stagger: 0.08, ease: "power2.out" },
                    "-=0.3"
                )
                contents.forEach((content, index) => {
                    if (index === 0) return
                    const prev = contents[index - 1]
                    const prevSep = separators[index - 1]
                    const nextSep = separators[index]
                    const prevId = ids[index - 1]
                    const nextId = ids[index]
                    const prevPhoto = photos[index - 1]
                    const nextPhoto = photos[index]
                    timeline.to(
                        prev,
                        { height: 0, opacity: 0, duration: 1.4, ease: "power4.inOut" },
                        "+=0.4"
                    )
                    if (prevSep) {
                        timeline.to(
                            prevSep,
                            { opacity: 0.35, scaleX: 0.7, duration: 1, ease: "power2.inOut" },
                            "<"
                        )
                    }
                    if (prevId) {
                        timeline.to(
                            prevId,
                            { opacity: 0.5, scale: 1, color: "rgba(255,255,255,0.5)", duration: 0.6, ease: "power2.out" },
                            "<"
                        )
                    }
                    if (prevPhoto) {
                        timeline.to(
                            prevPhoto,
                            { scale: 1, filter: "brightness(0.9)", duration: 0.6, ease: "power2.out" },
                            "<"
                        )
                    }
                    timeline.fromTo(
                        content,
                        { height: 0, opacity: 0 },
                        { height: "auto", opacity: 1, duration: 1.6, ease: "power4.inOut" },
                        "<"
                    )
                    timeline.fromTo(
                        contentChildren[index],
                        { opacity: 0, y: 14 },
                        { opacity: 1, y: 0, duration: 1.1, stagger: 0.15, ease: "power2.out" },
                        "<+0.12"
                    )
                    if (nextSep) {
                        timeline.to(
                            nextSep,
                            { opacity: 0.9, scaleX: 1.08, duration: 0.5, ease: "power2.inOut" },
                            "<"
                        )
                        timeline.to(
                            nextSep,
                            { scaleX: 1, duration: 0.4, ease: "power2.out" },
                            ">"
                        )
                    }
                    if (nextId) {
                        timeline.to(
                            nextId,
                            { opacity: 1, scale: 1.08, color: "#ffffff", duration: 0.6, ease: "power2.out" },
                            "<"
                        )
                    }
                    if (nextPhoto) {
                        timeline.to(
                            nextPhoto,
                            { scale: 1.03, filter: "brightness(1.05)", duration: 0.6, ease: "power2.out" },
                            "<"
                        )
                    }
                })
                timeline.set(wrapperEl, { zIndex: 0 }, ">+1")
            }

            const addJoinTimeline = (timeline: gsap.core.Timeline, section: HTMLElement) => {
                const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
                if (prefersReduced) {
                    gsap.set(section.querySelectorAll("*"), { clearProps: "opacity,transform,filter" })
                    return
                }
                timeline.from(
                    section.querySelectorAll(".join-kicker"),
                    {
                        y: 12,
                        opacity: 0,
                        duration: 0.6,
                        ease: "power3.out",
                    },
                ).from(
                    section.querySelectorAll(".join-title-word"),
                    {
                        y: 40,
                        opacity: 0,
                        duration: 0.9,
                        stagger: 0.1,
                        ease: "power4.out",
                    },
                    "-=0.2"
                ).from(
                    section.querySelectorAll(".join-desc-word"),
                    {
                        y: 14,
                        opacity: 0,
                        duration: 0.5,
                        stagger: 0.01,
                        ease: "power2.out",
                    },
                    "-=0.25"
                ).from(
                    section.querySelectorAll(".join-actions > *"),
                    {
                        y: 16,
                        opacity: 0,
                        duration: 0.6,
                        stagger: 0.12,
                        ease: "power2.out",
                    },
                    "-=0.2"
                )
            }

            const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches

            let previousStory: string | undefined
            sections.forEach((section, i) => {
                const story = section.dataset.story
                const sectionTl = gsap.timeline()

                // Crossfade
                if (i > 0) {
                    sectionTl
                        .to(sections[i - 1], { opacity: 0, duration: 0.2 }, 0)
                        .to(section, { opacity: 1, duration: 0.2 }, 0)
                }

                // HERO SECTION (scrubbed with section timeline)
                if (story === "hero_section") {
                    addHeroTimeline(sectionTl, section)
                }

                // FEATURES SECTION
                if (story === "features") {
                    addFeaturesTimeline(sectionTl, section)
                }
                if (story === "programs") {
                    addProgramsTimeline(sectionTl, section)
                }
                if (story === "programs-pseudo") {
                    addProgramsPseudoTimeline(sectionTl, section)
                }
                if (story === "trainers") {
                    addTrainersTimeline(sectionTl, section)
                }
                if (story === "join") {
                    addJoinTimeline(sectionTl, section)
                }
                if (previousStory === "trainers" && story !== "trainers") {
                    const navRoot = document.querySelector<HTMLElement>(".nav-root")
                    const navLinks = document.querySelector<HTMLElement>(".nav-links")
                    const navActions = document.querySelector<HTMLElement>(".nav-actions")
                    const navInner = document.querySelector<HTMLElement>(".nav-inner")
                    if (navRoot && navLinks && navActions && navInner) {
                        sectionTl.to(
                            navRoot,
                            {
                                x: "0vw",
                                width: "90%",
                                paddingLeft: 16,
                                paddingRight: 16,
                                duration: 2,
                                ease: "power1.in",
                                y: 0
                            },
                            0
                        )
                    }
                }

                const rawDuration = sectionTl.duration()
                const sectionDuration = Math.max(minSectionTime, rawDuration + sectionPadding)
                if (story === "hero_section") {
                    heroSectionStart = cursor
                    heroSectionEnd = cursor + sectionDuration
                }
                if (story === "features") {
                    featuresSectionStart = cursor
                    featuresSectionEnd = cursor + sectionDuration
                }
                if (story === "trainers") {
                    trainersSectionStart = cursor
                    trainersSectionEnd = cursor + sectionDuration
                }
                if (rawDuration > 0) {
                    sectionTl.duration(sectionDuration)
                }
                tl.addLabel(`section-${i}`, cursor)
                tl.add(sectionTl, cursor)

                cursor += sectionDuration
                previousStory = story ?? undefined
            })

            const updateWebGL = (self: ScrollTrigger) => {
                const time = self.progress * Math.max(1, cursor)
                const transitionSpan = Math.max(0.6, minSectionTime)
                const active =
                    time >= heroSectionStart && time <= featuresSectionEnd
                let transitionProgress = 0
                if (time <= heroSectionEnd) {
                    transitionProgress = 0
                } else if (time >= heroSectionEnd + transitionSpan) {
                    transitionProgress = 1
                } else {
                    transitionProgress = (time - heroSectionEnd) / transitionSpan
                }
                window.dispatchEvent(
                    new CustomEvent("webgl-transition", {
                        detail: { progress: transitionProgress, active },
                    })
                )
            }


            let snapTween: gsap.core.Tween | null = null
            let intentDir: 1 | -1 | 0 = 0
            let snapLock = false
            let intentTimer: number | null = null
            let lastTrigger: ScrollTrigger | null = null

            // Main ScrollTrigger
            const trigger = ScrollTrigger.create({
                id: "scroll-story",
                trigger: wrapper.current,
                start: "top top",
                end: `+=${Math.max(1, cursor) * 80}%`,
                scrub: true,
                pin: true,
                animation: tl,
                onUpdate: self => {
                    lastTrigger = self
                    window.dispatchEvent(
                        new CustomEvent("scroll-progress", {
                            detail: { progress: self.progress },
                        })
                    )
                    if (progressRef?.current) {
                        gsap.set(progressRef.current, {
                            scaleX: self.progress,
                            transformOrigin: "left center",
                        })
                    }
                    if (progressTextRef?.current) {
                        progressTextRef.current.textContent = `${Math.round(self.progress * 100)}%`
                    }
                    updateWebGL(self)
                },
                onRefresh: self => {
                    updateWebGL(self)
                },
            })
            updateWebGL(trigger)

            // autoplay hero section by programmatic scroll
            if (!prefersReduced) {
                const getSectionTarget = (active: ScrollTrigger, sectionEnd: number) => {
                    const start = active.start
                    const end = active.end
                    const total = Math.max(1, cursor)
                    const paddedEnd = Math.max(0, sectionEnd - snapPadding)
                    const target = start + (paddedEnd / total) * (end - start)
                    return Number.isFinite(target) ? target : start
                }
                const getSectionStart = (active: ScrollTrigger, sectionStart: number) => {
                    const start = active.start
                    const end = active.end
                    const total = Math.max(1, cursor)
                    const target = start + (sectionStart / total) * (end - start)
                    return Number.isFinite(target) ? target : start
                }
                const playSnap = (to: number, from?: number) => {
                    if (snapTween || snapLock) return
                    const state = { p: 0 }
                    const baseFrom = from ?? window.scrollY
                    const active = lastTrigger ?? trigger
                    const total = Math.max(1, active.end - active.start)
                    const distance = Math.abs(to - baseFrom)
                    const dur = gsap.utils.clamp(0.9, 3.5, 1.0 + (distance / total) * 2.4)
                    snapLock = true
                    snapTween = gsap.to(state, {
                        p: 1,
                        duration: dur,
                        ease: "power3.out",
                        onUpdate: () => {
                            const next = baseFrom + (to - baseFrom) * state.p
                            window.scrollTo(0, next)
                        },
                        onComplete: () => {
                            snapTween = null
                            snapLock = false
                        },
                    })
                }

                const playHeroForward = (from?: number) => {
                    const target = getSectionTarget(lastTrigger ?? trigger, heroSectionEnd)
                    playSnap(target, from)
                }
                const playHeroReverse = (from?: number) => {
                    const start = getSectionStart(lastTrigger ?? trigger, heroSectionStart)
                    playSnap(start, from)
                }
                const playFeaturesForward = (from?: number) => {
                    const target = getSectionTarget(lastTrigger ?? trigger, featuresSectionEnd)
                    playSnap(target, from)
                }
                const playFeaturesReverse = (from?: number) => {
                    const start = getSectionStart(lastTrigger ?? trigger, featuresSectionStart)
                    playSnap(start, from)
                }

                const onIntent = (delta: number) => {
                    if (delta === 0) return
                    if (snapLock) return
                    intentDir = delta > 0 ? 1 : -1
                    if (intentTimer) window.clearTimeout(intentTimer)
                    intentTimer = window.setTimeout(() => {
                        const active = lastTrigger ?? trigger
                        const now = active.scroll()
                        const heroTarget = getSectionTarget(active, heroSectionEnd)
                        // const heroStart = getSectionStart(active, heroSectionStart)
                        const featuresTarget = getSectionTarget(active, featuresSectionEnd)
                        // const featuresStart = getSectionStart(active, featuresSectionStart)

                        // Broaden the detection zones for snapping
                        const inHero = now <= heroTarget + 5
                        const inFeatures = now > heroTarget + 5 && now <= featuresTarget + 5

                        intentTimer = null
                        if (intentDir !== 0) {
                            const dir = intentDir
                            intentDir = 0
                            if (inHero) {
                                if (dir > 0) playHeroForward(now)
                                else playHeroReverse(now)
                            } else if (inFeatures) {
                                if (dir > 0) playFeaturesForward(now)
                                else playFeaturesReverse(now)
                            }
                        }
                    }, 320)
                }

                const onWheel = (e: WheelEvent) => onIntent(e.deltaY)
                const onKey = (e: KeyboardEvent) => {
                    if (["ArrowDown", "PageDown", "Space"].includes(e.key)) onIntent(1)
                    if (["ArrowUp", "PageUp"].includes(e.key)) onIntent(-1)
                }
                const onTouchStart = (event: TouchEvent) => {
                    const target = event.target as HTMLElement | null
                    if (target?.closest?.("[data-hero-snap='ignore']")) return
                    onIntent(1)
                }

                window.addEventListener("wheel", onWheel, { passive: true })
                window.addEventListener("keydown", onKey)
                window.addEventListener("touchstart", onTouchStart, { passive: true })

                const onHeroSnap = (event: Event) => {
                    const custom = event as CustomEvent<{ dir?: "forward" | "reverse" }>
                    const dir = custom.detail?.dir ?? "forward"
                    if (dir === "forward") {
                        playHeroForward(lastTrigger?.scroll())
                    } else {
                        playHeroReverse(lastTrigger?.scroll())
                    }
                }
                window.addEventListener("hero-snap", onHeroSnap as EventListener)

                cleanupSnap = () => {
                    window.removeEventListener("wheel", onWheel)
                    window.removeEventListener("keydown", onKey)
                    window.removeEventListener("touchstart", onTouchStart)
                    window.removeEventListener("hero-snap", onHeroSnap as EventListener)
                }
            }

        }, wrapper)

        return () => {
            cleanupSnap?.()
            ScrollTrigger.getById("scroll-story")?.kill()
            ctx.revert()
        }
    }, [])
}
