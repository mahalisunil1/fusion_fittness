"use client";

import { useRef, useLayoutEffect, useState, useEffect } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DynamicThreeTransitionEngine, type SequenceStep } from "./components/ThreeTransitionEngine";
import ProgramsOverlay from "./components/ProgramsOverlay";
import TrainersOverlay from "./components/TrainersOverlay";
import TestimonialsOverlay from "./components/TestimonialsOverlay";
import { NavBar } from "./components/Navbar";
import ScrollIndicator from "./components/ScrollIndicator";
import MinimalLoader from "./components/MinimalLoader";
import AboutStatsMobileRail from "./components/AboutStatsMobileRail";
import Footer from "./components/Footer";

export default function HomePage() {
  const hasResetScrollRef = useRef(false);

  // Refs for local animations
  const chapter1Ref = useRef<HTMLDivElement>(null);
  const chapter2Ref = useRef<HTMLDivElement>(null);
  const chapter3Ref = useRef<HTMLDivElement>(null);
  const chapter4Ref = useRef<HTMLDivElement>(null);
  const tl1 = useRef<gsap.core.Timeline | null>(null);
  const tl2 = useRef<gsap.core.Timeline | null>(null);
  const tl3 = useRef<gsap.core.Timeline | null>(null);
  const tl4 = useRef<gsap.core.Timeline | null>(null);
  const tl5 = useRef<gsap.core.Timeline | null>(null);
  // Exit timelines for smoke-fade-out per section
  const exitTl1 = useRef<gsap.core.Timeline | null>(null);
  const exitTl2 = useRef<gsap.core.Timeline | null>(null);
  const exitTl4 = useRef<gsap.core.Timeline | null>(null);

  const BRAND_WORDS = ["FUSION", "FITNESS"];
  const QUOTE_WORDS = ["EMBRACE", "THE", "POWER", "WITHIN"];
  const SECOND_QUOTE_WORDS = [
    "Unleash",
    "your",
    "strength",
    "Transform",
    "your",
    "body,",
    "Redefine",
    "your",
    "limits",
  ];
  const ABOUT_TITLE_WORDS = ["About", "Fusion", "Fitness"];
  const ABOUT_DESC_WORDS = ["Built", "for", "Strength", "&", "Results"];

  const activeMembersRef = useRef<HTMLDivElement>(null);
  const trainersRef = useRef<HTMLDivElement>(null);
  const transformationsRef = useRef<HTMLDivElement>(null);

  // Mobile stat refs
  const activeMembersMobileRef = useRef<HTMLDivElement>(null);
  const trainersMobileRef = useRef<HTMLDivElement>(null);
  const transformationsMobileRef = useRef<HTMLDivElement>(null);
  const statsRailRef = useRef<HTMLDivElement>(null);
  const statsContainerRef = useRef<HTMLDivElement>(null);
  const ctxRef = useRef<gsap.Context | null>(null);

  const PROGRAMS_DATA = [
    {
      title: "Cardio",
      tagline: "Unleash Your Vitality",
      description:
        "Push your limits with high-intensity cardio sessions designed to torch calories, boost endurance, and strengthen your heart. From sprinting to sustained pacing, we build your engine for life.",
      image: "/sections/programs/cardio/cardio.webp",
    },
    {
      title: "Crossfit",
      tagline: "Forging Elite Fitness",
      description:
        "Master functional movements performed at high intensity. Our Crossfit program combines weightlifting, gymnastics, and metabolic conditioning to prepare you for any physical challenge.",
      image: "/sections/programs/crossfit/crossfit.webp",
    },
    {
      title: "Diet Plan",
      tagline: "Fuel Your Potential",
      description:
        "Precision nutrition tailored to your goals. Our expert nutritionists design meal plans that complement your training, optimize recovery, and ensure sustainable results through science-backed habits.",
      image: "/sections/programs/diet-plan/diet_plan.webp",
    },
    {
      title: "Weight Training",
      tagline: "Build Your Foundation",
      description:
        "Sculpt your physique and develop raw power. We focus on compound lifts, progressive overload, and perfect form to help you gain muscle, increase bone density, and dominate the weight room.",
      image: "/sections/programs/weight-training/weight-training.webp",
    },
    {
      title: "Zumba",
      tagline: "Rhythm and Power",
      description:
        "Experience the ultimate dance-fitness party. High-energy beats meet effective body-sculpting moves for a full-body workout that feels like a celebration. Move, sweat, and feel the groove.",
      image: "/sections/programs/zumba/zumba.webp",
    },
  ];

  const TRAINERS_DATA = [
    {
      id: "01",
      name: "Sudhir Sahu",
      bio: "Certified strength coach focused on athletic development, precision technique, and sustainable progress.",
      image: "/sections/trainers/our_trainers/sudhir.webp",
    },
    {
      id: "02",
      name: "Riya Kar",
      bio: "Mobility and recovery specialist with a focus on pain-free movement and longevity.",
      image: "/sections/trainers/our_trainers/riya.webp",
    },
    {
      id: "03",
      name: "D. Ramesh",
      bio: "Hybrid conditioning coach blending strength blocks, endurance, and metabolic finishers.",
      image: "/sections/trainers/our_trainers/d.ramesh.webp",
    },
  ];

  const TESTIMONIALS_DATA = [
    {
      title: "Aarav Patel",
      desc: '"Six months in, my strength and conditioning jumped. The coaching is precise, the energy is real."',
      rating: 4,
      initials: "AP",
    },
    {
      title: "Maya Chen",
      desc: '"I finally feel athletic again. My mobility improved and the programming keeps me consistent."',
      rating: 5,
      initials: "MC",
    },
    {
      title: "Jordan Blake",
      desc: '"The hybrid blocks are brutal in the best way. PRs across lifts and faster splits."',
      rating: 4,
      initials: "JB",
    },
    {
      title: "Leila Hassan",
      desc: '"Recovery sessions fixed my shoulders. I train harder now with zero setbacks."',
      rating: 5,
      initials: "LH",
    },
  ];
  const [sequenceState, setSequenceState] = useState<SequenceStep[]>([]);

  // State to track mobile status for scrub tuning
  const [isMobile, setIsMobile] = useState(false);

  const storyImages = [
    "/sections/hero/hero_bg_opt.webp",
    "/sections/about/about_bg_opt.webp",
    "/sections/programs/cardio/cardio.webp",
    "/sections/programs/crossfit/crossfit.webp",
    "/sections/programs/diet-plan/diet_plan.webp",
    "/sections/programs/weight-training/weight-training.webp",
    "/sections/programs/zumba/zumba.webp",
    "/sections/trainers/trainers_bg.webp",
    "/sections/testimonials/testimonials_bg.webp",
    "/sections/footer/footer.webp",
  ];

  const focalPoints: Array<[number, number]> = [
    [0.5, 0.5], // Hero
    [0.5, 0.5], // About
    [0.5, 0.5], // Cardio
    [0.5, 0.5], // Crossfit
    [0.5, 0.5], // Diet Plan
    [0.5, 0.5], // Weight Training
    [0.5, 0.5], // Zumba
    [0.5, 0.5], // Trainers
    [0.5, 0.5], // Testimonials
    [0.5, 0.5], // Footer
  ];

  const displacementImages = [
    "/displacements/displacement-one.webp",
    "/displacements/displacement-two.webp",
  ];

  // State to track when the engine has loaded and rendered the DOM elements
  const [isEngineReady, setIsEngineReady] = useState(false);
  const [isLoaderFinished, setIsLoaderFinished] = useState(false);

  useLayoutEffect(() => {
    setIsMobile(/iPhone|iPad|iPod|Android/i.test(navigator.userAgent));
  }, []);

  // Safety refresh for ScrollTrigger after loader finishes to ensure all trigger points are accurate
  useEffect(() => {
    if (isLoaderFinished) {
      sessionStorage.setItem("hasPlayedLoader", "true");
      const timeout = setTimeout(() => {
        gsap.registerPlugin(ScrollTrigger);
        ScrollTrigger.refresh();
      }, 500);
      return () => clearTimeout(timeout);
    }
  }, [isLoaderFinished]);

  // 1. Initialize Sequence Structure (Content)
  useLayoutEffect(() => {
    const initialSequence: SequenceStep[] = [
      {
        type: "hold",
        duration: isMobile ? 5 : 6, // Balanced for mobile stability
        onUpdate: (progress) => {
          // Phase split: 0–0.25 entrance, 0.25–0.85 rock-solid hold plateau, 0.85–1.0 smoke exit
          if (progress <= 0.25) {
            const p = progress / 0.25;
            if (tl1.current) tl1.current.progress(p);
            if (exitTl1.current) exitTl1.current.progress(0);
          } else if (progress <= 0.85) {
            if (tl1.current) tl1.current.progress(1);
            if (exitTl1.current) exitTl1.current.progress(0);
          } else {
            const exitP = (progress - 0.85) / 0.15;
            if (tl1.current) tl1.current.progress(1);
            if (exitTl1.current) exitTl1.current.progress(exitP);
          }
        },
        content: (
          <div ref={chapter1Ref} className="relative w-full h-full">
            {/* Brand Name Overlay */}
            <div className="absolute inset-x-6 bottom-24 z-20 flex max-w-[100vw] flex-col items-start gap-3 text-left sm:inset-x-10 sm:bottom-24 sm:max-w-4xl">
              <div className="overflow-hidden">
                <h1 className="brand_name text-6xl leading-[0.95] tracking-wide font-sans sm:text-9xl">
                  {BRAND_WORDS.map((word, index) => (
                    <span
                      key={`${word}-${index}`}
                      className="hero-word pt-2 inline-block pr-10"
                    >
                      {word}
                    </span>
                  ))}
                </h1>
              </div>
            </div>

            {/* Subtitle & Quote Overlay */}
            <div className="absolute inset-x-6 bottom-10 z-10 flex max-w-[90vw] flex-col items-start gap-3 text-left sm:inset-x-10 sm:bottom-14 sm:max-w-4xl lg:bottom-16">
              <div className="overflow-hidden">
                <h1 className="hero-subtitle leading-[0.95] p-2 tracking-wide font-sans text-4xl sm:text-6xl text-white">
                  {QUOTE_WORDS.map((word, index) => (
                    <span
                      key={`${word}-${index}`}
                      className="quote_word relative pt-3 inline-block pr-4 sm:pr-7"
                    >
                      {word}
                    </span>
                  ))}
                </h1>
              </div>

              <div className="overflow-hidden py-2">
                <h1 className="leading-[0.95] tracking-wide font-sans text-2xl text-white/80">
                  {SECOND_QUOTE_WORDS.map((word, index) => (
                    <span
                      key={`${word}-${index}`}
                      className="secondary_quote_word pt-4 relative inline-block pr-3"
                    >
                      {word}
                    </span>
                  ))}
                </h1>
              </div>
            </div>

            {/* Scroll Indicator */}
            <ScrollIndicator />
          </div>
        ),
      },
      { type: "transition", duration: isMobile ? 1.2 : 1.5, transitionMode: "cinematic" },
      {
        type: "hold",
        duration: isMobile ? 8 : 10, // Increased for much better readability
        onUpdate: (progress) => {
          // Phase split: 0–0.15 entrance, 0.15–0.90 hold plateau (expanded), 0.90–1.0 exit
          if (progress <= 0.15) {
            const p = progress / 0.15;
            if (tl2.current) tl2.current.progress(p);
            if (exitTl2.current) exitTl2.current.progress(0);
          } else if (progress <= 0.90) {
            if (tl2.current) tl2.current.progress(1);
            if (exitTl2.current) exitTl2.current.progress(0);
          } else {
            const exitP = (progress - 0.90) / 0.10;
            if (tl2.current) tl2.current.progress(1);
            if (exitTl2.current) exitTl2.current.progress(exitP);
          }
        },
        content: (progress: number) => (
          <div
            ref={chapter2Ref}
            className="relative z-10 mx-auto flex h-full w-full max-w-6xl flex-col justify-end gap-8 px-6 pb-12 text-white sm:gap-10 sm:px-10 sm:pb-16 lg:flex-row lg:items-end lg:justify-between lg:pb-20"
          >
            <div className="max-w-2xl text-left">
              <p className="about-desc overflow-hidden hidden sm:block text-[12px] font-semibold tracking-[0.1em] text-white/50 sm:text-sm">
                {ABOUT_TITLE_WORDS.map((word, index) => (
                  <span
                    key={index}
                    className="about-desc-word inline-block pr-2"
                  >
                    {word}
                  </span>
                ))}
              </p>
              <h2 className="about-title mt-6 overflow-hidden text-5xl leading-[1.1] tracking-tight sm:text-6xl">
                {ABOUT_DESC_WORDS.map((word, index) => (
                  <span
                    key={index}
                    className="about-title-word inline-block pr-5"
                  >
                    {word}
                  </span>
                ))}
              </h2>
              <p className="mt-10 max-w-xl about-meta-desc text-sm leading-relaxed text-white/70 sm:text-base lg:text-lg">
                Fusion Fitness is a performance-driven gym focused on strength,
                functional training, and holistic wellness to deliver real
                results.
              </p>
            </div>

            <div className="relative hidden lg:flex flex-col lg:flex-row gap-12 mt-16 lg:mt-0 lg:ml-20">
              <div className="about-divider-vertical absolute -left-12 hidden lg:block" />
              <div className="flex flex-col gap-10">
                <div className="stat-tile stat-tile-desktop translate-y-8 lg:translate-x-4">
                  <div className="stat-number active-members-glow" ref={activeMembersRef}>0</div>
                  <div className="stat-label">Active Members</div>
                </div>

                <div className="stat-tile stat-tile-desktop lg:-translate-x-12">
                  <div className="stat-number trainers-glow" ref={trainersRef}>0</div>
                  <div className="stat-label">Certified Trainers</div>
                </div>
              </div>

              <div className="flex flex-col justify-center">
                <div className="stat-tile stat-tile-desktop lg:translate-y-20 lg:translate-x-8">
                  <div className="stat-number transformations-glow" ref={transformationsRef}>0</div>
                  <div className="stat-label">Success Stories</div>
                </div>

                <div className="mt-12 text-[10px] uppercase tracking-[0.5em] text-white/20 vertical-lr hidden lg:block">
                  EST. 2019 // FUSION PRECISION
                </div>
              </div>
            </div>

            <AboutStatsMobileRail
              progress={progress}
              activeMembersRef={activeMembersMobileRef}
              trainersRef={trainersMobileRef}
              transformationsRef={transformationsMobileRef}
            />
          </div>
        ),
      },
      { type: "transition", duration: isMobile ? 1.0 : 1, transitionMode: "displace", dispIndex: 1 },
      // --- PROGRAMS SEQUENCE ---
      ...PROGRAMS_DATA.map((prog, index) => [
        {
          type: "hold" as const,
          duration: isMobile ? 4.5 : 5,
          groupId: "programs",
          content: (progress: number) => (
            <ProgramsOverlay
              programs={PROGRAMS_DATA}
              activeIndex={index}
              progress={progress}
            />
          ),
        },
        ...(index < PROGRAMS_DATA.length - 1
          ? [
            {
              type: "transition" as const,
              duration: isMobile ? 1.1 : 1.2,
              groupId: "programs",
              transitionMode: "displace" as const,
              dispIndex: 0,
            },
          ]
          : []),
      ]).flat(),
      { type: "transition", duration: isMobile ? 1.1 : 1.2, transitionMode: "cinematic" },
      // --- TRAINERS ---
      {
        type: "hold",
        duration: isMobile ? 10 : 12,
        onUpdate: (progress) => {
          if (progress <= 0.25) {
            if (tl3.current) tl3.current.progress(progress / 0.25);
          } else if (progress <= 0.85) {
            if (tl3.current) tl3.current.progress(1);
          }
        },
        content: (progress: number) => (
          <div ref={chapter3Ref} className="w-full h-full">
            <TrainersOverlay trainers={TRAINERS_DATA} progress={progress} />
          </div>
        ),
      },
      { type: "transition", duration: isMobile ? 1.1 : 1.2, transitionMode: "displace", dispIndex: 1 },
      // --- TESTIMONIALS ---
      {
        type: "hold",
        duration: isMobile ? 12 : 15,
        onUpdate: (progress) => {
          if (progress <= 0.2) {
            const p = progress / 0.2;
            if (tl4.current) tl4.current.progress(Math.min(1, p * 1.5));
            if (exitTl4.current) exitTl4.current.progress(0);
          } else if (progress <= 0.9) {
            if (tl4.current) tl4.current.progress(1);
            if (exitTl4.current) exitTl4.current.progress(0);
          } else {
            const exitP = (progress - 0.9) / 0.1;
            if (tl4.current) tl4.current.progress(1);
            if (exitTl4.current) exitTl4.current.progress(exitP);
          }
        },
        content: (progress: number) => (
          <div ref={chapter4Ref} className="w-full h-full">
            <TestimonialsOverlay testimonials={TESTIMONIALS_DATA} progress={progress} />
          </div>
        ),
      },
      // --- FOOTER ---
      { type: "transition", duration: isMobile ? 1.1 : 1.2, transitionMode: "cinematic" },
      {
        type: "hold",
        duration: isMobile ? 3.5 : 4.0,
        content: (p: number) => <Footer progress={p} />,
      },
    ];

    console.log("[HomePage] Setting sequence state");
    setSequenceState(initialSequence);
  }, [isMobile]);

  // 2. Build Timelines
  useLayoutEffect(() => {
    if (sequenceState.length === 0) return;
    if (!isEngineReady || !isLoaderFinished) return;
    if (!chapter1Ref.current) return;

    let retryCount = 0;
    const maxRetries = 30;

    const buildAll = () => {
      if (ctxRef.current) ctxRef.current.revert();

      ctxRef.current = gsap.context(() => {
        const heroWords = chapter1Ref.current?.querySelectorAll(".hero-word");
        const brandName = chapter1Ref.current?.querySelector(".brand_name");
        const heroSubtitle = chapter1Ref.current?.querySelector(".hero-subtitle");

        if (!heroWords || heroWords.length === 0 || !brandName || !heroSubtitle) {
          if (retryCount < maxRetries) {
            retryCount++;
            requestAnimationFrame(buildAll);
            return;
          }
          return;
        }

        // Entrance
        gsap.timeline({ delay: 0.2 })
          .from(heroWords, { opacity: 0, scale: 1.08, x: 20, stagger: 0.08, ease: "power2.out", duration: 0.7 })
          .fromTo(brandName, { letterSpacing: "0.2em" }, { letterSpacing: "0.06em", duration: 0.8, ease: "power2.out" }, "<")
          .fromTo(heroSubtitle, { opacity: 0, filter: "blur(6px)", y: 12 }, { opacity: 1, filter: "blur(0px)", y: 0, duration: 0.7, ease: "power2.out" }, "-=0.2")
          .fromTo(".scroll-indicator-root", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, ease: "power3.out" }, "-=0.5")
          .to(".nav-root", { opacity: 1, y: 0, duration: 1.0, ease: "expo.out", pointerEvents: "auto" }, 0)
          .fromTo(".nav-reveal", { x: -20, opacity: 0 }, { x: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: "power3.out" }, 0);

        // Chapter Builders
        const buildCh1 = () => {
          const tl = gsap.timeline({ paused: true });
          const qWords = chapter1Ref.current?.querySelectorAll(".quote_word");
          const sWords = chapter1Ref.current?.querySelectorAll(".secondary_quote_word");
          if (heroWords && qWords && sWords) {
            gsap.set([qWords, sWords], { y: 150 });
            tl.fromTo(heroWords, { y: 0, skewX: 0 }, { y: -270, skewX: 5, duration: 3, stagger: 0.05, ease: "power2.out" }, 0);
            tl.fromTo(qWords, { y: 150 }, { y: 0, duration: 1, stagger: 0.05, ease: "power2.out" }, 0.8);
            tl.fromTo(sWords, { y: 150 }, { y: 0, duration: 1, stagger: 0.05, ease: "power2.out" }, "<");
            tl.to(".scroll-indicator-root", { opacity: 0, y: -50, duration: 1, ease: "power2.in" }, 0);
          }
          return tl;
        };

        const buildCh2 = () => {
          const tl = gsap.timeline({ paused: true });
          tl.fromTo(".about-desc-word", { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.05, ease: "expo.out" })
            .fromTo(".about-title-word", { y: 100, opacity: 0, filter: "blur(10px)" }, { y: 0, opacity: 1, filter: "blur(0px)", duration: 1.2, stagger: 0.1, ease: "expo.out" }, "-=0.6")
            .fromTo(".about-meta-desc", { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "power2.out" }, "-=0.8")
            .fromTo(".stat-tile-desktop", { y: 40, opacity: 0, filter: "blur(10px)" }, { y: 0, opacity: 1, filter: "blur(0px)", duration: 1, stagger: 0.15, ease: "expo.out" }, "-=1");

          tl.to({}, {
            duration: 2.5,
            onUpdate: function () {
              const p = this.progress();
              const updateLabel = (ref: React.RefObject<HTMLDivElement | null>, val: number, suffix = "") => {
                if (ref.current) ref.current.textContent = Math.ceil(p * val).toString() + suffix;
              };
              updateLabel(activeMembersRef, 500, "+");
              updateLabel(activeMembersMobileRef, 500, "+");
              updateLabel(trainersRef, 25);
              updateLabel(trainersMobileRef, 25);
              updateLabel(transformationsRef, 150);
              updateLabel(transformationsMobileRef, 150);
            }
          }, "-=1.5");
          return tl;
        };

        const buildCh3 = () => {
          if (!chapter3Ref.current) return null;
          const tl = gsap.timeline({ paused: true });
          tl.to(".nav-root", { y: -120, opacity: 0, duration: 0.8, ease: "power3.out" }, 0);
          tl.from(".trainers-title", { y: 100, opacity: 0, duration: 1.5, ease: "power4.out" })
            .from(".trainers-drawer", { x: 200, opacity: 0, duration: 2, ease: "power4.out" }, "-=1.5");
          return tl;
        };

        const buildCh4 = () => {
          if (!chapter4Ref.current) return null;
          const tl = gsap.timeline({ paused: true });
          tl.to(".nav-root", { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" }, 0);
          tl.from(".testimonials-title", { y: 60, opacity: 0, duration: 1.2, ease: "power4.out" })
            .from(".testimonials-desc", { y: 20, opacity: 0, duration: 1, ease: "power2.out" }, "-=0.8");
          return tl;
        };

        tl1.current = buildCh1();
        tl2.current = buildCh2();
        tl3.current = buildCh3();
        tl4.current = buildCh4();

        // Exit timelines
        const smokeOut = { opacity: 0, y: -24, filter: "blur(10px)", duration: 0.55, ease: "power2.in" };

        exitTl1.current = gsap.timeline({ paused: true }).to(".quote_word", { ...smokeOut, stagger: 0.06 }, 0);
        exitTl2.current = gsap.timeline({ paused: true }).to(".about-title-word", { ...smokeOut, stagger: 0.06 }, 0);
        exitTl4.current = gsap.timeline({ paused: true }).to(".testimonials-title", { ...smokeOut, stagger: 0.06 }, 0);

        if (!hasResetScrollRef.current) {
          hasResetScrollRef.current = true;
          window.scrollTo({ top: 0, behavior: "auto" });
        }
      });
    };

    buildAll();

    const onResize = () => {
      [tl1, tl2, tl3, tl4, tl5].forEach(ref => ref.current?.invalidate());
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      if (ctxRef.current) ctxRef.current.revert();
    };
  }, [sequenceState, isEngineReady, isLoaderFinished]);

  const totalDuration = sequenceState.reduce((acc, step) => acc + step.duration, 0);

  return (
    <main className="relative min-h-screen bg-black text-white" style={{ minHeight: `${totalDuration * 100}vh` }}>
      <MinimalLoader onComplete={() => setIsLoaderFinished(true)} isReady={isEngineReady} />
      <DynamicThreeTransitionEngine
        storyImages={storyImages}
        focalPoints={focalPoints}
        displacementImages={displacementImages}
        transitionDuration={0.9}
        displacementIntensity={0.15}
        rotationAngles={[0.2, -0.4]}
        transitionModes={["cinematic", "displace", "displace", "displace", "displace", "displace", "cinematic", "displace", "cinematic"]}
        quality="high"
        sequence={sequenceState}
        scrubDelay={0.6}
        preloadCount={10}
        suppressLoader={true}
        onLoad={() => setIsEngineReady(true)}
      />
    </main>
  );
}
