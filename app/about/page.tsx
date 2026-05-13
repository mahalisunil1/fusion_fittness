"use client";

import CustomCursor from "../components/CustomCursor";

export default function AboutPage() {
  return (
    <main className="relative min-h-screen bg-[#f6f5f1] text-[#0b0b10] overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.18),transparent_55%),radial-gradient(circle_at_70%_20%,rgba(239,68,68,0.18),transparent_45%)]" />
      <CustomCursor />

      {/* Section 1: Hero-style Entrance */}
      <section className="mx-auto w-[92%] max-w-7xl pt-40 pb-24">
        <div className="grid gap-20 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div className="relative">
            <div className="overflow-hidden rounded-[32px] bg-white shadow-[0_30px_80px_rgba(0,0,0,0.1)]">
              <div
                className="h-[500px] w-full bg-cover bg-center"
                style={{
                  backgroundImage: "url('/about/bentomorph.webp')",
                }}
              />
            </div>
            <div className="absolute -bottom-12 -right-8 w-[65%] overflow-hidden rounded-[28px] border border-white/60 bg-white/80 backdrop-blur-md shadow-[0_20px_60px_rgba(0,0,0,0.15)] hidden sm:block">
              <div
                className="h-[280px] w-full bg-cover bg-center"
                style={{
                  backgroundImage: "url('/about/backdips.webp')",
                }}
              />
            </div>

            <div className="mt-16 flex items-center gap-6">
              <div className="h-px w-12 bg-black/20" />
              <div>
                <p className="text-base font-bold tracking-tight">4.9/5 RATING</p>
                <p className="text-xs uppercase tracking-[0.2em] text-black/40">
                  Based on 250+ elite reviews
                </p>
              </div>
            </div>
          </div>

          <div className="lg:pl-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-black/5 bg-white px-5 py-2 text-[11px] font-bold uppercase tracking-[0.4em] text-black/60 shadow-sm">
              Our Philosophy
            </div>
            <h1 className="mt-10 text-6xl sm:text-7xl lg:text-8xl font-bold leading-[1.05] tracking-tight">
              Built for <br />
              <span className="text-black/30 italic font-medium">Every Body</span>
            </h1>
            <p className="mt-12 text-lg sm:text-xl leading-[1.75] text-black/60 max-w-xl">
              Fusion Fitness is more than a gym. It is a community that supports
              every fitness journey. From beginners to advanced athletes, we
              provide structured training and world-class coaching.
            </p>

            <div className="mt-16 grid gap-6 sm:grid-cols-2">
              <div className="stat-tile bg-white border-black/5 p-6 !w-auto">
                <div className="flex items-center gap-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-black text-white">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <path d="M4 12h16M12 4v16" stroke="currentColor" strokeWidth="2.5" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-bold uppercase tracking-wider">Modern Gear</p>
                    <p className="text-xs text-black/40">Elite training spaces</p>
                  </div>
                </div>
              </div>
              
              <div className="stat-tile bg-white border-black/5 p-6 !w-auto">
                <div className="flex items-center gap-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-black text-white">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <path d="M6 18c4-6 8-6 12 0" stroke="currentColor" strokeWidth="2.5" />
                      <path d="M6 6h12" stroke="currentColor" strokeWidth="2.5" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-bold uppercase tracking-wider">Expert Coaches</p>
                    <p className="text-xs text-black/40">Guided excellence</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Vision & Mission */}
      <section className="mx-auto w-[92%] max-w-7xl pb-32">
        <div className="rounded-[40px] bg-white p-8 sm:p-16 shadow-[0_25px_70px_rgba(0,0,0,0.06)] border border-black/[0.03]">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1]">
              Where science-based training meets <span className="text-black/20">real-world results</span>
            </h2>
          </div>

          <div className="mt-20 grid gap-16 lg:grid-cols-[1.1fr_1fr] items-center">
            <div className="overflow-hidden rounded-[32px] bg-black/5 shadow-inner">
              <div
                className="h-[450px] w-full bg-cover bg-center grayscale hover:grayscale-0 transition-all duration-700"
                style={{
                  backgroundImage: "url('/about/squat.webp')",
                }}
              />
            </div>
            
            <div className="space-y-10 lg:pl-10">
              <div className="group">
                <div className="flex items-center gap-4 mb-3">
                  <div className="h-px w-8 bg-black/10 group-hover:w-12 transition-all duration-500" />
                  <p className="text-xs uppercase tracking-[0.4em] font-bold text-black/30">Our Mission</p>
                </div>
                <p className="text-xl sm:text-2xl font-bold leading-snug">
                  Motivate and support every member through precision-structured workouts that deliver.
                </p>
              </div>

              <div className="group">
                <div className="flex items-center gap-4 mb-3">
                  <div className="h-px w-8 bg-black/10 group-hover:w-12 transition-all duration-500" />
                  <p className="text-xs uppercase tracking-[0.4em] font-bold text-black/30">Our Vision</p>
                </div>
                <p className="text-xl sm:text-2xl font-bold leading-snug">
                  Build the most trusted fitness destination through expertise, community, and coaching excellence.
                </p>
              </div>

              <div className="group">
                <div className="flex items-center gap-4 mb-3">
                  <div className="h-px w-8 bg-black/10 group-hover:w-12 transition-all duration-500" />
                  <p className="text-xs uppercase tracking-[0.4em] font-bold text-black/30">Our Value</p>
                </div>
                <p className="text-xl sm:text-2xl font-bold leading-snug">
                  Smart training, authentic community support, and lasting, life-changing results.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Performance Features */}
      <section className="mx-auto w-[92%] max-w-7xl pb-40">
        <div className="grid gap-16 lg:grid-cols-[1fr_1.2fr] items-start">
          <div className="lg:sticky lg:top-32">
            <div className="inline-flex items-center gap-2 rounded-full border border-black/5 bg-white px-5 py-2 text-[11px] font-bold uppercase tracking-[0.4em] text-black/60 shadow-sm">
              Our Features
            </div>
            <h3 className="mt-8 text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1]">
              Performance built <br />
              <span className="text-black/20">for impact</span>
            </h3>
            <p className="mt-8 text-lg text-black/60 max-w-md leading-relaxed">
              Every detail is engineered to push you further. From the gear to the atmosphere, we've removed every obstacle to your progress.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            <div className="stat-tile relative overflow-hidden rounded-[32px] bg-white border border-black/5 p-8 group shadow-[0_20px_60px_rgba(0,0,0,0.05)] !w-auto">
              <div className="relative z-10">
                <p className="text-[10px] uppercase tracking-[0.4em] font-bold text-black/30">Group Training</p>
                <p className="mt-6 text-xl font-bold leading-snug">
                  High-intensity collective sessions that build consistency through shared energy.
                </p>
              </div>
            </div>

            <div className="stat-tile bg-white border-black/5 p-8 flex flex-col justify-between min-h-[220px] !w-auto">
              <div>
                <p className="text-[10px] uppercase tracking-[0.4em] font-bold text-black/30">Location</p>
                <p className="mt-6 text-lg font-bold">
                  Wellness Plaza, <br />
                  2nd Floor, Main City.
                </p>
              </div>
              <p className="text-[10px] text-black/40 mt-4">AMple Parking // easy access</p>
            </div>

            <div className="stat-tile bg-white border-black/5 p-8 md:col-span-2 !w-auto">
              <p className="text-[10px] uppercase tracking-[0.4em] font-bold text-black/30 mb-8">Structured Programs</p>
              <div className="flex flex-wrap gap-3">
                {[
                  "Endurance",
                  "Personal Training",
                  "Yoga",
                  "Weight Loss",
                  "Strength",
                  "Nutrition",
                ].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-black/5 bg-black/[0.02] px-5 py-2 text-xs font-bold tracking-wider uppercase text-black/60 hover:bg-black hover:text-white transition-all duration-300 cursor-default"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
