"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import CustomCursor from "../components/CustomCursor";

// Register ScrollTrigger
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const IMAGES = [
  { src: "/gallery/3841851-man-3502830_1280.webp", alt: "Grit" },
  { src: "/gallery/adjooy-ai-generated-9730542_1280.webp", alt: "Resolve" },
  { src: "/gallery/andremcenroe-gym-595597_1280.webp", alt: "Gym" },
  { src: "/gallery/andrey_braynsk-man-5886580_1280.webp", alt: "Drive" },
  {
    src: "/gallery/creativecanvasshop-fitness-10114299_1280.webp",
    alt: "Motion",
  },
  { src: "/gallery/energiefitness-workout-6783020_1280.webp", alt: "Workout" },
  { src: "/gallery/ghasoub-ai-generated-8665325_1280.webp", alt: "Focus" },
  {
    src: "/gallery/hansuan_fabregas-ai-generated-8706774_1280.webp",
    alt: "Intensity",
  },
  {
    src: "/gallery/harmony412-home-workout-5089052_1280.webp",
    alt: "Home Workout",
  },
  {
    src: "/gallery/imaginethatstudio-ai-generated-8703075_1280.webp",
    alt: "Momentum",
  },
  { src: "/gallery/janeb13-fitness-1181814_1280.webp", alt: "Fitness" },
  { src: "/gallery/jboelhower-weights-642573_1280.webp", alt: "Weights" },
  { src: "/gallery/jillrose999-dumbell-5237133_1280.webp", alt: "Dumbbell" },
  {
    src: "/gallery/kchristensen3250-fitness-4872817_1280.webp",
    alt: "Training",
  },
  { src: "/gallery/lewisgoodphotos-gym-5000169_1280.webp", alt: "Strength" },
  { src: "/gallery/luottoni17-weightlifting-5730110_1280.webp", alt: "Lift" },
  { src: "/gallery/lvladikov-activity-7145032_1280.webp", alt: "Discipline" },
  {
    src: "/gallery/mikewildadventure-kettlebell-6545997_1280.webp",
    alt: "Kettlebell",
  },
  { src: "/gallery/pexels-man-1282232_1280.webp", alt: "Focus" },
  { src: "/gallery/scottwebb-training-828760_1280.webp", alt: "Endurance" },
  {
    src: "/gallery/sohag_hawlader-ai-generated-8988805_1280.webp",
    alt: "Power",
  },
  { src: "/gallery/tacofleur-tyre-push-2140997_1280.webp", alt: "Conditioning" },
  { src: "/gallery/teamsmashgame-fitness-465203_1280.webp", alt: "Athlete" },
  {
    src: "/gallery/this_is_engineering-boxing-4904901_1280.webp",
    alt: "Boxing",
  },
  { src: "/gallery/tixonov_valentin-boxing-4651826_1280.webp", alt: "Fight" },
  { src: "/gallery/whitedaemon-stripper-1221639_1280.webp", alt: "Power" },
  {
    src: "/gallery/zoe-animation-studio-kettle-bell-592905_1280.webp",
    alt: "Kettle Bell",
  },
];

export default function GalleryPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const galleryItemsRef = useRef<(HTMLDivElement | null)[]>([]);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const [visibleCount, setVisibleCount] = useState(12);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Entrance Animations
      const tl = gsap.timeline();

      tl.fromTo(
        headerRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, ease: "power3.out", delay: 0.2 },
      );

      tl.fromTo(
        galleryItemsRef.current,
        { opacity: 0, y: 50 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.05, ease: "power2.out" },
        "-=0.4",
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>(".gallery-scale");
      let scrollTimeout: number | null = null;

      const onScrollStart = () => {
        gsap.to(items, {
          scale: 1.03,
          duration: 0.2,
          ease: "power2.out",
          overwrite: true,
        });

        if (scrollTimeout) window.clearTimeout(scrollTimeout);
        scrollTimeout = window.setTimeout(() => {
          gsap.to(items, {
            scale: 1,
            duration: 0.6,
            ease: "power3.out",
            overwrite: true,
          });
        }, 120);
      };

      const onScrollEnd = () => {
        gsap.to(items, {
          scale: 1,
          duration: 0.6,
          ease: "power3.out",
          overwrite: true,
        });
      };

      ScrollTrigger.addEventListener("scrollStart", onScrollStart);
      ScrollTrigger.addEventListener("scrollEnd", onScrollEnd);

      return () => {
        ScrollTrigger.removeEventListener("scrollStart", onScrollStart);
        ScrollTrigger.removeEventListener("scrollEnd", onScrollEnd);
        if (scrollTimeout) window.clearTimeout(scrollTimeout);
      };
    }, containerRef);

    return () => ctx.revert();
  }, [visibleCount]);

  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((count) => Math.min(count + 6, IMAGES.length));
        }
      },
      { rootMargin: "800px", threshold: 0.01 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => {
      if (visibleCount >= IMAGES.length) return;
      const scrollTop =
        window.scrollY || document.documentElement.scrollTop || 0;
      const scrollHeight =
        document.documentElement.scrollHeight || document.body.scrollHeight || 0;
      const nearBottom = window.innerHeight + scrollTop >= scrollHeight - 800;
      if (nearBottom) {
        setVisibleCount((count) => Math.min(count + 6, IMAGES.length));
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [visibleCount]);

  useEffect(() => {
    if (viewerIndex === null) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setViewerIndex(null);
      if (event.key === "ArrowRight") {
        setViewerIndex((idx) =>
          idx === null ? idx : (idx + 1) % IMAGES.length,
        );
      }
      if (event.key === "ArrowLeft") {
        setViewerIndex((idx) =>
          idx === null ? idx : (idx - 1 + IMAGES.length) % IMAGES.length,
        );
      }
    };

    document.body.style.overflow = "hidden";
    if (window.history.state?.galleryViewer !== true) {
      window.history.pushState({ galleryViewer: true }, "");
    }
    window.addEventListener("keydown", onKeyDown);
    const onPopState = () => setViewerIndex(null);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("popstate", onPopState);
    };
  }, [viewerIndex]);

  const addToRefs = (el: HTMLDivElement | null) => {
    if (el && !galleryItemsRef.current.includes(el)) {
      galleryItemsRef.current.push(el);
    }
  };

  return (
    <main className="bg-[#f6f5f1] min-h-screen text-[#0b0b10] overflow-x-hidden selection:bg-black selection:text-white">
      <CustomCursor />

      {/* Header */}
      <section
        ref={headerRef}
        className="pt-40 pb-16 px-6 sm:px-12 flex flex-col items-center justify-center text-center z-10 relative opacity-0"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(0,0,0,0.03),transparent_55%),radial-gradient(circle_at_70%_20%,rgba(251,191,36,0.05),transparent_45%)]" />
        <h1 className="relative z-10 text-5xl sm:text-8xl tracking-[-0.04em] mb-5 text-[#0b0b10] drop-shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
          PERSPECTIVE
        </h1>
        <p className="relative z-10 max-w-xl text-xs sm:text-sm uppercase tracking-[0.35em] text-black/60 drop-shadow-[0_6px_18px_rgba(0,0,0,0.02)]">
          A visual study of human performance.
        </p>
      </section>

      {/* Gallery Grid */}
      <div
        ref={containerRef}
        className="max-w-[1600px] mx-auto px-4 md:px-8 pb-40 relative z-0"
      >
        <div className="columns-2 sm:columns-2 lg:columns-3 xl:columns-4 gap-2 sm:gap-4 md:gap-6 [column-fill:balance]">
          {IMAGES.slice(0, visibleCount).map((img, i) => (
            <GalleryItem
              key={i}
              img={img}
              imageIndex={i}
              addToRefs={addToRefs}
              onOpen={() => setViewerIndex(i)}
            />
          ))}
        </div>
        <div ref={loadMoreRef} className="h-16" />
      </div>
      {viewerIndex !== null && (
        <div
          className="fixed inset-0 z-[10050] bg-black/80 backdrop-blur-xl"
          onClick={() => {
            setViewerIndex(null);
            if (window.history.state?.galleryViewer) {
              window.history.back();
            }
          }}
        >
          <div
            className="absolute inset-0"
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              const startX = touchStartX.current;
              const endX = e.changedTouches[0]?.clientX ?? null;
              if (startX === null || endX === null) return;
              const delta = endX - startX;
              if (Math.abs(delta) < 40) return;
              if (delta < 0) {
                setViewerIndex((idx) =>
                  idx === null ? idx : (idx + 1) % IMAGES.length,
                );
              } else {
                setViewerIndex((idx) =>
                  idx === null ? idx : (idx - 1 + IMAGES.length) % IMAGES.length,
                );
              }
            }}
          />
          <div
            className="relative mx-auto flex h-full max-w-6xl items-center justify-center px-4"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={IMAGES[viewerIndex].src}
              alt={IMAGES[viewerIndex].alt}
              className="max-h-[82vh] w-auto max-w-full rounded-2xl border border-white/10 shadow-[0_30px_80px_rgba(0,0,0,0.55)]"
            />

            <button
              type="button"
              onClick={() =>
                setViewerIndex((idx) =>
                  idx === null ? idx : (idx - 1 + IMAGES.length) % IMAGES.length,
                )
              }
              className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-white/10 p-3 text-white/80 backdrop-blur-md transition hover:bg-white/20"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M15 6l-6 6 6 6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              onClick={() =>
                setViewerIndex((idx) =>
                  idx === null ? idx : (idx + 1) % IMAGES.length,
                )
              }
              className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-white/10 p-3 text-white/80 backdrop-blur-md transition hover:bg-white/20"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M9 6l6 6-6 6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => {
                setViewerIndex(null);
                if (window.history.state?.galleryViewer) {
                  window.history.back();
                }
              }}
              className="absolute top-6 right-6 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[10px] uppercase tracking-[0.3em] text-white/70 backdrop-blur-md transition hover:bg-white/20"
            >
              Back
            </button>

            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-[10px] uppercase tracking-[0.35em] text-white/80 backdrop-blur-md">
              {IMAGES[viewerIndex].alt}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function GalleryItem({
  img,
  addToRefs,
  onOpen,
}: {
  img: { src: string; alt: string };
  addToRefs: (el: HTMLDivElement | null) => void;
  imageIndex: number;
  onOpen: () => void;
}) {
  const itemRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [isInView, setIsInView] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const node = itemRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={(el) => {
        addToRefs(el);
        itemRef.current = el;
      }}
      className={`group relative w-full break-inside-avoid mb-2 sm:mb-4 md:mb-6 transition-opacity duration-700 ${isInView ? "opacity-100" : "opacity-0"}`}
    >
      <button
        type="button"
        onClick={onOpen}
        className="relative w-full overflow-hidden rounded-xl border border-black/5 bg-black/5 text-left transition-transform duration-500 hover:-translate-y-1"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
        {!isLoaded && (
          <div className="absolute inset-0">
            <div className="h-full w-full animate-pulse bg-black/5" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-black/5 to-transparent animate-[shimmer_1.6s_ease-in-out_infinite]" />
          </div>
        )}
        {isInView && (
          <img
            src={img.src}
            alt={img.alt}
            className={`gallery-scale w-full h-auto object-cover transition-all duration-700 ease-[0.16,1,0.3,1] opacity-90 group-hover:opacity-100 will-change-transform ${isLoaded ? "opacity-100" : "opacity-0"}`}
            loading="lazy"
            ref={imgRef}
            onLoad={() => setIsLoaded(true)}
          />
        )}
      </button>
      <div className="absolute bottom-4 left-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100">
        <span className="text-xs font-bold uppercase tracking-widest text-[#0b0b10]">
          {img.alt}
        </span>
      </div>
    </div>
  );
}
