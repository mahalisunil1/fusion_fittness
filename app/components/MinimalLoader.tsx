"use client";

import React, { useRef, useState, useLayoutEffect } from "react";
import gsap from "gsap";

interface MinimalLoaderProps {
  onComplete?: () => void;
  minDuration?: number; // in ms
  isReady?: boolean; // Wait until this is true AND minDuration is met
}

export default function MinimalLoader({
  onComplete,
  minDuration = 3000,
  isReady = true,
}: MinimalLoaderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const leftGridRef = useRef<HTMLDivElement>(null);
  const rightGridRef = useRef<HTMLDivElement>(null);
  const usionRef = useRef<HTMLSpanElement>(null);
  const itnessRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  const [minDurationMet, setMinDurationMet] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [shouldSkip, setShouldSkip] = useState(false);

  // Check for loader suppression (internal navigation)
  useLayoutEffect(() => {
    const hasPlayed = sessionStorage.getItem("hasPlayedLoader");
    if (hasPlayed === "true") {
      setShouldSkip(true);
      onComplete?.();
    }
  }, [onComplete]);

  // Toggle body loading state
  useLayoutEffect(() => {
    document.body.setAttribute("data-loading", "true");
    return () => {
      document.body.removeAttribute("data-loading");
    };
  }, []);

  // Initial Entrance & Split Animation
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // Create the main timeline
      const tl = gsap.timeline();

      // Ensure initial states
      gsap.set([leftGridRef.current, rightGridRef.current], {
        gridTemplateColumns: "0fr",
      });
      gsap.set([usionRef.current, itnessRef.current], {
        opacity: 0,
      });
      gsap.set(progressRef.current, {
        width: "0%",
      });

      // Animate Progress Bar over exact minDuration (running independently)
      gsap.to(progressRef.current, {
        width: "100%",
        duration: minDuration / 1000,
        ease: "linear",
        onComplete: () => {
          setMinDurationMet(true);
        },
      });

      // Cinematic Entrance
      tl.to(wrapperRef.current, {
        opacity: 1,
        y: 0,
        duration: 1.2,
        ease: "power3.out",
      });

      // Signature Reveal (The Split)
      const proxy = { reveal: 0 };

      tl.to(proxy, {
        reveal: 1,
        duration: 1.5,
        ease: "power2.inOut",
        delay: 0.2, // Small pause after entrance before splitting
        onUpdate: () => {
          const r = proxy.reveal;
          if (leftGridRef.current) leftGridRef.current.style.gridTemplateColumns = `${r}fr`;
          if (rightGridRef.current) rightGridRef.current.style.gridTemplateColumns = `${r}fr`;

          const opacity = Math.max(0, r * 1.5 - 0.5);
          if (usionRef.current) usionRef.current.style.opacity = opacity.toString();
          if (itnessRef.current) itnessRef.current.style.opacity = opacity.toString();
        },
      });

    }, containerRef);

    return () => ctx.revert();
  }, [minDuration]);

  // Exit Animation Sequence (Triggered when both conditions met)
  useLayoutEffect(() => {
    if (minDurationMet && isReady && !isExiting) {
      setIsExiting(true);

      gsap.to(containerRef.current, {
        opacity: 0,
        scale: 1.05,
        filter: "blur(20px)",
        duration: 0.8,
        ease: "power2.inOut",
        onStart: () => {
          onComplete?.();
        },
      });
    }
  }, [minDurationMet, isReady, isExiting, onComplete]);

  if (shouldSkip) return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black text-white overflow-hidden"
    >
      <div 
        ref={wrapperRef}
        className="flex flex-col items-center justify-center"
        style={{ opacity: 0, transform: "translateY(20px)" }}
      >
        
        {/* Signature Reveal Text */}
        <div className="flex items-center justify-center font-['Dimica'] tracking-[0.5em] sm:tracking-[0.8em] leading-none text-xs sm:text-sm uppercase translate-x-[0.25em] sm:translate-x-[0.4em]">
          <span>F</span>

          <div ref={leftGridRef} className="grid" style={{ gridTemplateColumns: "0fr" }}>
            <div className="overflow-hidden min-w-0 pr-[0.5em] sm:pr-[0.8em]">
              <span ref={usionRef} style={{ opacity: 0 }}>USION</span>
            </div>
          </div>

          <span>F</span>

          <div ref={rightGridRef} className="grid" style={{ gridTemplateColumns: "0fr" }}>
            <div className="overflow-hidden min-w-0">
              <span ref={itnessRef} style={{ opacity: 0 }}>ITNESS</span>
            </div>
          </div>
        </div>

        {/* Centered Progress Bar */}
        <div className="mt-12 w-48 sm:w-64 h-[1px] bg-white/10 overflow-hidden relative">
          <div
            ref={progressRef}
            className="absolute top-0 left-0 h-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.4)]"
          />
        </div>

      </div>
    </div>
  );
}
