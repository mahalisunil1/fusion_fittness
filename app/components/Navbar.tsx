"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import AudioVisualizer from "./AudioVisualiser";

export function NavBar() {
  const [open, setOpen] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname?.startsWith(href));
  const [scrolled, setScrolled] = useState(false);

  // Handle scroll for glassmorphism
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Handle Escape key to close menu
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  // Audio and Reveal logic
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = 0.2;

    // Reveal navbar if not home page (home page handled by chapter reveal logic)
    if (!isHome) {
      gsap.to(".nav-root", {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: "power3.out",
        pointerEvents: "auto"
      });
      gsap.fromTo([".nav-logo", ".nav-links a", ".nav-actions"],
        { opacity: 0, x: -200 },
        { opacity: 1, x: 0, duration: 0.5, stagger: 0.02, ease: "power3.out" }
      );
    }

    // Attempt auto-play
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsAudioPlaying(true);
        })
        .catch((error) => {
          console.log("Autoplay prevented:", error);
          setIsAudioPlaying(false);
        });
    }
  }, [isHome]);

  const toggleAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isAudioPlaying) {
      // Fade out
      let vol = audio.volume;
      const fadeOut = setInterval(() => {
        if (vol > 0.05) {
          vol -= 0.05;
          audio.volume = vol;
        } else {
          clearInterval(fadeOut);
          audio.pause();
          setIsAudioPlaying(false);
        }
      }, 50);
    } else {
      // Fade in
      audio.volume = 0;
      audio.play().catch((e) => console.error("Audio play failed:", e));
      setIsAudioPlaying(true);
      let vol = 0;
      const fadeIn = setInterval(() => {
        if (vol < 0.2) {
          vol += 0.02;
          audio.volume = vol;
        } else {
          clearInterval(fadeIn);
        }
      }, 50);
    }
  };

  return (
    <>
      <audio ref={audioRef} src="/audio/main.mp3" loop className="hidden" />

      <nav
        data-hero-snap="ignore"
        className={`nav-root fixed top-0 left-0 w-full z-[9999] px-6 sm:px-12 transition-all duration-500 ${scrolled 
          ? (isHome ? "py-4 bg-black/20 backdrop-blur-md border-b border-white/10" : "py-4 bg-[#f6f5f1]/80 backdrop-blur-md border-b border-black/5") 
          : "py-8 bg-transparent"}`}
      >
        <div className={`mx-auto flex items-center justify-between text-[11px] uppercase tracking-[0.4em] ${isHome ? "text-white" : "text-[#0b0b10]"}`}>
          {/* Logo - Signature Style */}
          <div className="overflow-hidden">
            <Link
              href="/"
              className="nav-logo nav-reveal inline-block font-sans font-light text-[13px] sm:text-xl tracking-[0.15em] sm:tracking-[0.4em] whitespace-nowrap uppercase opacity-90 hover:opacity-100 transition-opacity"
            >
              Fusion Fitness
            </Link>
          </div>

          <div className="nav-links hidden items-center gap-10 font-semibold lg:flex text-[12px] sm:text-[13px]">
            <div className="overflow-hidden">
              <Link className="nav-reveal group relative inline-block" href="/gallery">
                <span className={`relative z-10 ${isActive("/gallery") ? (isHome ? "text-white" : "text-[#0b0b10]") : ""}`}>
                  Gallery
                </span>
                <span
                  className={`absolute left-0 -bottom-1 h-[1px] w-full origin-left ${isHome ? "bg-white/70" : "bg-black/40"} transition-transform duration-300 scale-x-0 group-hover:scale-x-100`}
                />
              </Link>
            </div>
            <div className="overflow-hidden">
              <Link className="nav-reveal group relative inline-block" href="/about">
                <span className={`relative z-10 ${isActive("/about") ? (isHome ? "text-white" : "text-[#0b0b10]") : ""}`}>
                  About
                </span>
                <span
                  className={`absolute left-0 -bottom-1 h-[1px] w-full origin-left ${isHome ? "bg-white/70" : "bg-black/40"} transition-transform duration-300 scale-x-0 group-hover:scale-x-100`}
                />
              </Link>
            </div>
          </div>

          <div className="nav-actions hidden items-center gap-8 lg:flex">
            <div className="overflow-hidden">
              <Link
                href="/join"
                className="nav-reveal group relative inline-block px-2 py-1 transition-colors duration-300 mix-blend-normal text-[13px] sm:text-[14px]"
              >
                <span className="relative z-10 font-bold">Join Now</span>
                <span className={`absolute left-0 -bottom-1 h-[1px] w-full origin-right scale-x-0 ${isHome ? "bg-white" : "bg-black"} transition-transform duration-300 group-hover:origin-left group-hover:scale-x-100`} />
              </Link>
            </div>

            <div className="hidden items-center gap-4 lg:flex">
              <div className="overflow-hidden">
                <button
                  onClick={toggleAudio}
                  className={`nav-reveal w-8 h-8 flex items-center justify-center transition-opacity duration-300 hover:opacity-100 ${isAudioPlaying ? "opacity-100" : "opacity-40"}`}
                  aria-label={isAudioPlaying ? "Mute Sound" : "Enable Sound"}
                >
                  {isAudioPlaying ? (
                    <AudioVisualizer isPlaying={true} isDark={!isHome} />
                  ) : (
                    <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24" className={isHome ? "text-white" : "text-black"}>
                      <path d="M3.63 3.63a.996.996 0 000 1.41L7.29 8.7 7 9H4c-.55 0-1 .45-1 1v4c0 .55.45 1 1 1h3l3.29 3.29c.63.63 1.71.18 1.71-.71v-4.17l4.18 4.18c-.49.37-1.02.68-1.6.91-.36.15-.58.53-.58.92 0 .72.73 1.18 1.39.91.8-.33 1.55-.77 2.22-1.31l1.34 1.34a.996.996 0 101.41-1.41L5.05 3.63a.996.996 0 00-1.42 0zM19 12c0 .82-.15 1.61-.41 2.34l1.53 1.53c.56-1.17.88-2.48.88-3.87 0-3.83-2.4-7.11-5.78-8.4-.59-.23-1.22.23-1.22.86v.19c0 .38.25.71.61.85C17.18 6.54 19 9.06 19 12zm-8.71-6.29l-.17.17L12 7.76V6.41c0-.89-1.08-1.34-1.71-.71z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-hidden lg:hidden">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className={`nav-reveal flex items-center gap-1.5 rounded-full border px-2.5 sm:px-3 py-1.5 sm:py-2 text-[10px] sm:text-[12px] font-semibold uppercase tracking-[0.15em] sm:tracking-[0.25em] ${isHome ? "border-white/30 text-white/80" : "border-black/20 text-black/70"}`}
            >
              Menu
              <span className="flex h-3.5 w-3.5 flex-col justify-center gap-[3px]">
                <span className={`h-[1px] w-full ${isHome ? "bg-white/80" : "bg-black/60"}`} />
                <span className={`h-[1px] w-full ${isHome ? "bg-white/80" : "bg-black/60"}`} />
              </span>
            </button>
          </div>
        </div>
      </nav>

      <div
        data-hero-snap="ignore"
        className={`fixed inset-0 z-[10002] bg-black/60 backdrop-blur-sm transition-opacity ${open ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        onClick={() => setOpen(false)}
      />

      <aside
        data-hero-snap="ignore"
        className={`fixed right-0 top-0 z-[10002] h-full w-[82%] max-w-sm transform rounded-l-3xl border-l border-white/10 bg-white/10 p-6 text-white shadow-2xl backdrop-blur-xl transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"
          }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-[15px] uppercase tracking-[0.3em] text-white/60">
            Menu
          </span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-full border border-white/30 px-3 py-1 text-[11px] uppercase tracking-[0.2em]"
          >
            Close
          </button>
        </div>

        <div className="mt-10 space-y-6 text-xl font-semibold">
          <Link className="group relative block w-fit" href="/gallery">
            <span className={`relative z-10 ${isActive("/gallery") ? "text-white" : ""}`}>
              Gallery
            </span>
            <span
              className={`absolute left-0 -bottom-1 h-[1px] w-full origin-left bg-white/70 transition-transform duration-300 ${isActive("/gallery") ? "scale-x-0" : "scale-x-0"
                } group-hover:scale-x-100`}
            />
          </Link>
          <Link className="group relative block w-fit" href="/about">
            <span className={`relative z-10 ${isActive("/about") ? "text-white" : ""}`}>
              About
            </span>
            <span
              className={`absolute left-0 -bottom-1 h-[1px] w-full origin-left bg-white/70 transition-transform duration-300 ${isActive("/about") ? "scale-x-0" : "scale-x-0"
                } group-hover:scale-x-100`}
            />
          </Link>
          <Link className="group relative block w-fit" href="/join">
            <span className={`relative z-10 ${isActive("/join") ? "text-white" : ""}`}>
              Join Now
            </span>
            <span
              className={`absolute left-0 -bottom-1 h-[1px] w-full origin-left bg-white/70 transition-transform duration-300 ${isActive("/join") ? "scale-x-0" : "scale-x-0"
                } group-hover:scale-x-100`}
            />
          </Link>
        </div>

        <div className="mt-10 space-y-3 text-sm uppercase tracking-[0.25em] text-white/70">
          <button
            type="button"
            onClick={toggleAudio}
            className={`flex w-full items-center justify-between rounded-2xl border border-white/20 px-4 py-3 transition ${isAudioPlaying
              ? "border-white/60 bg-white/5 text-white"
              : "text-white/70"
              }`}
          >
            Sound
            <span className="text-white/50">
              {isAudioPlaying ? "On" : "Off"}
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
