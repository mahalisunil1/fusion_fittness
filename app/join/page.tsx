"use client";

import { useEffect, useRef, useState } from "react";

export default function JoinPage() {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const [mapSrc, setMapSrc] = useState<string | null>(null);

  useEffect(() => {
    const target = mapRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setMapSrc(
            "https://maps.google.com/maps?q=20.32591668312188,85.81616732043705&t=&z=14&ie=UTF8&iwloc=&output=embed",
          );
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <main className="relative min-h-screen bg-[#f6f5f1] text-[#0b0b10] overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.18),transparent_55%),radial-gradient(circle_at_70%_20%,rgba(239,68,68,0.18),transparent_45%)]" />
      {/* Join Block */}
      <section
        className="mx-auto mt-28 w-[92%] max-w-6xl"
        style={{ contentVisibility: "auto", containIntrinsicSize: "900px" }}
      >
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] items-start">
          <div className="rounded-[24px] border border-black/10 bg-white p-6 sm:p-10 text-black">
            <div className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-black/5 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.35em] text-black/60">
              Join The Club
            </div>
            <h2 className="mt-6 text-3xl sm:text-4xl tracking-tight">
              Build the strongest version of you.
            </h2>
            <p className="mt-4 text-sm text-black/70">
              Premium coaching, structured programs, and a community that keeps
              you accountable. Train smarter with a plan designed around your
              goals.
            </p>
            <div className="mt-8 grid gap-4 text-xs text-black/70">
              <p>• Personalised assessment & onboarding</p>
              <p>• Strength, conditioning, and recovery tracks</p>
              <p>• Flexible scheduling and priority access</p>
            </div>
          </div>

          <div className="rounded-[24px] bg-white border border-white/10 text-black p-6 sm:p-8">
            <h2 className="text-2xl">Join Fusion Fitness</h2>
            <p className="mt-2 text-sm text-black/60">
              Tell us your goals and we’ll match you with the right program and
              coach.
            </p>

            <form className="mt-6 grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-black/70">
                    First Name *
                  </label>
                  <input
                    className="mt-2 w-full rounded-xl border border-black/10 bg-black/5 px-4 py-3 text-sm outline-none focus:border-black/30"
                    placeholder="Enter First Name"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-black/70">
                    Last Name *
                  </label>
                  <input
                    className="mt-2 w-full rounded-xl border border-black/10 bg-black/5 px-4 py-3 text-sm outline-none focus:border-black/30"
                    placeholder="Enter Last Name"
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-black/70">
                    Email Address *
                  </label>
                  <input
                    className="mt-2 w-full rounded-xl border border-black/10 bg-black/5 px-4 py-3 text-sm outline-none focus:border-black/30"
                    placeholder="Enter Email Address"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-black/70">
                    Phone Number *
                  </label>
                  <input
                    className="mt-2 w-full rounded-xl border border-black/10 bg-black/5 px-4 py-3 text-sm outline-none focus:border-black/30"
                    placeholder="Enter Phone Number"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-black/70">
                  Goal *
                </label>
                <select className="mt-2 w-full rounded-xl border border-black/10 bg-black/5 px-4 py-3 text-sm outline-none focus:border-black/30">
                  <option>Build strength</option>
                  <option>Lose weight</option>
                  <option>Improve conditioning</option>
                  <option>Mobility & recovery</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-black/70">
                  Message
                </label>
                <textarea
                  className="mt-2 h-28 w-full rounded-xl border border-black/10 bg-black/5 px-4 py-3 text-sm outline-none focus:border-black/30"
                  placeholder="Tell us about your training history and availability..."
                />
              </div>
              <button
                type="button"
                className="mt-2 w-fit rounded-full bg-amber-500 px-6 py-3 text-xs font-bold uppercase tracking-[0.3em] text-black transition hover:bg-amber-400"
              >
                Apply Now
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Location */}
      <section
        className="mx-auto mt-16 w-[92%] max-w-6xl"
        style={{ contentVisibility: "auto", containIntrinsicSize: "700px" }}
      >
        <div className="flex flex-col items-start gap-4">
          <h2 className="text-3xl sm:text-5xl tracking-tight text-[#0b0b10]">
            Start Your Fitness Journey
          </h2>
          <p className="max-w-2xl text-sm text-black/60">
            Visit us for a guided tour, meet the coaches, and set your plan in
            motion.
          </p>
        </div>

        <div
          ref={mapRef}
          className="mt-6 overflow-hidden rounded-[24px] border border-white/10 bg-white/5"
          style={{ contentVisibility: "auto", containIntrinsicSize: "520px" }}
        >
          <iframe
            title="Fusion Fitness Location"
            className="h-[320px] w-full sm:h-[420px] lg:h-[520px]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src={mapSrc ?? "about:blank"}
          />
        </div>
      </section>
    </main>
  );
}
