"use client";

import React, { useEffect, useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { HeroSettings } from "@/types/portfolio";

interface HeroSectionProps {
  hero: HeroSettings;
}

export function HeroSection({ hero }: HeroSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const scrollProgress = useMotionValue(0);

  // Deterministic viewport-rect progress (immune to ScrollTimeline + overflow-x-clip quirks)
  useEffect(() => {
    const update = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / scrollable));
      scrollProgress.set(p);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [scrollProgress]);

  // Layer 1: Mountain dawn backdrop subtle depth push
  const mountainY = useTransform(scrollProgress, [0, 1], ["0%", "10%"]);
  const mountainScale = useTransform(scrollProgress, [0, 1], [1, 1.09]);

  // Layer 2 (z-10): Realistic transparent forest canopies frame the outer edges at scroll=0
  // and rapidly part completely off-screen BEFORE the headline reaches center stage
  const leftFoliageX = useTransform(scrollProgress, [0, 0.42], ["0%", "-128%"]);
  const rightFoliageX = useTransform(scrollProgress, [0, 0.42], ["0%", "128%"]);
  const foliageScale = useTransform(scrollProgress, [0, 0.42], [1, 1.2]);
  const foliageOpacity = useTransform(scrollProgress, [0, 0.28, 0.44], [1, 0.85, 0]);

  // Layer 3 (z-20, ABOVE receding foliage, BEHIND person cutout):
  // Hidden cleanly at scroll=0 so trees never cover the text; rises unobstructed as forest opens
  const titleY = useTransform(scrollProgress, [0.1, 0.56, 1], ["200px", "0px", "-45px"]);
  const titleOpacity = useTransform(
    scrollProgress,
    [0.0, 0.16, 0.4, 0.92, 1],
    [0, 0.45, 1, 1, 0.88]
  );
  const titleScale = useTransform(scrollProgress, [0.12, 0.56], [0.92, 1.02]);

  // Layer 4 (z-30): Person silhouette stands in FRONT of the headline
  const personY = useTransform(scrollProgress, [0, 1], ["0%", "7%"]);
  const personScale = useTransform(scrollProgress, [0, 1], [1, 1.06]);

  const scrollCueOpacity = useTransform(scrollProgress, [0, 0.14], [1, 0]);

  return (
    <section
      id="home"
      ref={containerRef}
      aria-label="Halaman Pembuka Portofolio"
      className="relative h-[165vh] sm:h-[195vh] w-full bg-[#060A14]"
    >
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
        {/* Layer 1 (z-0): Mountain Sunrise Landscape Backdrop */}
        <motion.div
          style={
            prefersReduced
              ? undefined
              : { y: mountainY, scale: mountainScale }
          }
          className="absolute inset-0 z-0 will-change-transform"
        >
          <img
            src={hero.mountainImage}
            alt="Pemandangan pegunungan fajar berkabut"
            width={1800}
            height={1012}
            fetchPriority="high"
            className="h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#060A14]/45 via-[#060A14]/20 to-[#060A14]"
          />
        </motion.div>

        {/* Layer 2 (z-10): Background-free Realistic Tropical Forest Edges parting wide open */}
        {hero.showFoliage && (
          <>
            <motion.div
              aria-hidden="true"
              style={
                prefersReduced
                  ? undefined
                  : {
                      x: leftFoliageX,
                      scale: foliageScale,
                      opacity: foliageOpacity,
                    }
              }
              className="pointer-events-none absolute inset-y-0 left-0 z-10 h-full w-[30vw] sm:w-[25vw] max-w-[380px] origin-left will-change-transform"
            >
              <img
                src="/images/hero-foliage-left.png"
                alt=""
                width={389}
                height={756}
                className="h-full w-full object-cover object-right"
              />
            </motion.div>

            <motion.div
              aria-hidden="true"
              style={
                prefersReduced
                  ? undefined
                  : {
                      x: rightFoliageX,
                      scale: foliageScale,
                      opacity: foliageOpacity,
                    }
              }
              className="pointer-events-none absolute inset-y-0 right-0 z-10 h-full w-[30vw] sm:w-[25vw] max-w-[380px] origin-right will-change-transform"
            >
              <img
                src="/images/hero-foliage-right.png"
                alt=""
                width={378}
                height={756}
                className="h-full w-full object-cover object-left"
              />
            </motion.div>
          </>
        )}

        {/* Layer 3 (z-20): Giant Headline rising ABOVE receding trees & BEHIND person cutout */}
        <motion.div
          style={
            prefersReduced
              ? { opacity: 1, y: 0 }
              : { y: titleY, opacity: titleOpacity, scale: titleScale }
          }
          className="pointer-events-none absolute inset-x-0 top-[24%] sm:top-[22%] z-20 flex flex-col items-center justify-center px-4 text-center will-change-transform"
        >
          <h1 className="font-display font-black uppercase tracking-tight text-white drop-shadow-[0_10px_32px_rgba(6,10,20,0.8)] leading-[0.95] text-[clamp(2.4rem,8.2vw,7.2rem)] select-none">
            <span className="block">{hero.headlineTop}</span>
            <span className="block">{hero.headlineBottom}</span>
          </h1>
        </motion.div>

        {/* Layer 4 (z-30): Person Standing Cutout overlapping IN FRONT of the headline */}
        <motion.div
          style={
            prefersReduced
              ? undefined
              : { y: personY, scale: personScale }
          }
          className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center will-change-transform"
        >
          <div className="relative h-[56dvh] sm:h-[66dvh] md:h-[72dvh] aspect-[3/4] flex items-end justify-center">
            <img
              src={hero.personImage}
              alt="Siluet pemilik portofolio memandang ke arah gunung"
              width={825}
              height={1100}
              fetchPriority="high"
              className="h-full w-auto max-w-none object-contain object-bottom drop-shadow-[0_18px_36px_rgba(0,0,0,0.65)]"
            />
          </div>
        </motion.div>

        {/* Bottom seamless bridge into Dark About Me section */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-32 bg-gradient-to-t from-[#060A14] via-[#060A14]/75 to-transparent"
        />

        {/* Subtle Scroll Guidance Cue */}
        <motion.div
          style={prefersReduced ? undefined : { opacity: scrollCueOpacity }}
          className="pointer-events-none absolute bottom-7 inset-x-0 z-40 flex flex-col items-center gap-2 text-slate-200"
        >
          <span className="text-xs font-medium tracking-wide bg-slate-950/75 border border-white/15 px-3.5 py-1.5 rounded-full">
            Scroll ke bawah untuk menjelajah
          </span>
        </motion.div>
      </div>
    </section>
  );
}
