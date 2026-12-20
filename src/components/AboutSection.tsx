"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { AboutSettings, EducationItem, ExperienceItem } from "@/types/portfolio";
import { TopographicBg } from "@/components/TopographicBg";
import {
  CloseIcon,
  CodeIcon,
  DocumentIcon,
  ExternalIcon,
} from "@/components/Icons";
import { trackInteraction } from "@/lib/analytics";

interface AboutSectionProps {
  about: AboutSettings;
  education: EducationItem[];
  experience: ExperienceItem[];
  onJumpToProjects: () => void;
}

export function AboutSection({
  about,
  education,
  experience,
  onJumpToProjects,
}: AboutSectionProps) {
  const prefersReduced = useReducedMotion();
  const portraitRef = useRef<HTMLDivElement>(null);

  const [isHovering, setIsHovering] = useState(false);
  const [revealLocked, setRevealLocked] = useState(false);
  const [cvModalOpen, setCvModalOpen] = useState(false);

  // Smooth spring coordinates for spotlight X-Ray reveal
  const rawX = useMotionValue(180);
  const rawY = useMotionValue(170);
  const springX = useSpring(rawX, { stiffness: 260, damping: 28, mass: 0.5 });
  const springY = useSpring(rawY, { stiffness: 260, damping: 28, mass: 0.5 });

  const radius = Math.max(60, Math.min(220, about.spotlightRadius || 115));
  const spotlightMask = useMotionTemplate`radial-gradient(circle ${radius}px at ${springX}px ${springY}px, rgba(0,0,0,1) 46%, rgba(0,0,0,0.6) 72%, rgba(0,0,0,0) 100%)`;

  const updatePointer = useCallback(
    (clientX: number, clientY: number) => {
      const rect = portraitRef.current?.getBoundingClientRect();
      if (!rect) return;
      rawX.set(clientX - rect.left);
      rawY.set(clientY - rect.top);
    },
    [rawX, rawY]
  );

  // Escape closes CV modal (R-26, R-32)
  useEffect(() => {
    if (!cvModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCvModalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cvModalOpen]);

  const nameLines = about.fullName.split("\n").filter(Boolean);

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative bg-[#060A14] py-20 sm:py-28 lg:py-32 text-slate-50"
    >
      <TopographicBg variant="dark" />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        {/* Centered Section Title */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.55 }}
          className="mb-12 sm:mb-16 text-center"
        >
          <h2
            id="about-heading"
            className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white"
          >
            {about.sectionTitle}
          </h2>
        </motion.div>

        {/* 3-Column Composition Matching Reference Video */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-8">
          {/* Left Column: Greeting + Stacked Bold Name + View CV */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-4 order-1 text-center lg:text-left"
          >
            <p className="font-display text-2xl sm:text-3xl font-bold text-[#3B82F6]">
              {about.greeting}
            </p>
            <div className="mt-1 font-display text-4xl sm:text-5xl font-extrabold leading-[1.08] tracking-tight text-white">
              {nameLines.map((line, idx) => (
                <span key={idx} className="block">
                  {line}
                </span>
              ))}
            </div>

            <div className="mt-7 flex justify-center lg:justify-start">
              <button
                type="button"
                onClick={() => {
                  trackInteraction("cta-cv", "View CV", "cta");
                  setCvModalOpen(true);
                }}
                className="inline-flex min-h-[46px] items-center gap-2.5 rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] active:scale-[0.98]"
              >
                <DocumentIcon className="w-4 h-4" />
                <span>{about.cvButtonText}</span>
              </button>
            </div>
          </motion.div>

          {/* Center Column: Interactive X-Ray / Spotlight Reveal Portrait */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-4 order-2 flex flex-col items-center"
          >
            <div
              ref={portraitRef}
              onPointerEnter={(e) => {
                setIsHovering(true);
                updatePointer(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                setIsHovering(true);
                updatePointer(e.clientX, e.clientY);
              }}
              onPointerLeave={() => setIsHovering(false)}
              className="relative mx-auto w-full max-w-[320px] sm:max-w-[350px] aspect-[3/4] select-none touch-none overflow-hidden rounded-2xl"
            >
              {/* Subtle radial ground shadow for portrait depth */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 bottom-0 h-24 rounded-full bg-blue-600/20 blur-2xl"
              />

              {/* Base Studio Portrait */}
              <img
                src={about.basePortrait}
                alt={`Foto potret ${about.fullName.replace(/\n/g, " ")}`}
                width={720}
                height={960}
                className="relative z-10 h-full w-full object-contain object-bottom"
              />

              {/* Pixel-Aligned Alter-Ego X-Ray Reveal Layer */}
              <motion.div
                aria-hidden="true"
                style={
                  revealLocked
                    ? { opacity: 1 }
                    : {
                        opacity: isHovering ? 1 : 0,
                        WebkitMaskImage: spotlightMask,
                        maskImage: spotlightMask,
                      }
                }
                transition={{ duration: 0.22 }}
                className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-200"
              >
                <img
                  src={about.revealPortrait}
                  alt=""
                  width={720}
                  height={960}
                  className="h-full w-full object-contain object-bottom"
                />
              </motion.div>

              {/* Soft bottom fade to integrate waist cleanly into dark canvas */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-16 bg-gradient-to-t from-[#060A14] to-transparent"
              />
            </div>

            {/* Accessible Keyboard & Touch Reveal Toggle (R-03, R-32, R-39) */}
            <div className="mt-3 flex items-center gap-3">
              <button
                type="button"
                aria-pressed={revealLocked}
                onClick={() => {
                  setRevealLocked((prev) => !prev);
                  trackInteraction(
                    "about-xray-toggle",
                    "Toggle Alter-Ego Portrait",
                    "cta"
                  );
                }}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                  revealLocked
                    ? "border-red-500/70 bg-red-600/20 text-red-200 hover:bg-red-600/30"
                    : "border-slate-700 bg-slate-900 text-slate-200 hover:border-blue-500 hover:text-white"
                }`}
              >
                <span>
                  {revealLocked
                    ? "Kembalikan Foto Asli"
                    : "Arahkan kursor atau klik: Mode Alter-Ego"}
                </span>
              </button>
            </div>
          </motion.div>

          {/* Right Column: Bio Paragraph + View Projects */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-4 order-3 text-center lg:text-left"
          >
            <p className="text-sm sm:text-base leading-relaxed text-slate-200">
              {about.bio}
            </p>

            <div className="mt-7 flex justify-center lg:justify-start">
              <button
                type="button"
                onClick={() => {
                  trackInteraction("cta-projects", "View Projects", "cta");
                  onJumpToProjects();
                }}
                className="inline-flex min-h-[46px] items-center gap-2.5 rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] active:scale-[0.98]"
              >
                <CodeIcon className="w-4 h-4" />
                <span>{about.projectsButtonText}</span>
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Interactive CV Preview Dialog (R-26, R-32) */}
      <AnimatePresence>
        {cvModalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cv-dialog-title"
            className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/80 p-4"
            onClick={() => setCvModalOpen(false)}
          >
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto custom-scrollbar rounded-2xl border border-slate-700 bg-[#0D1322] p-6 sm:p-8 text-slate-100 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                    Curriculum Vitae
                  </p>
                  <h3
                    id="cv-dialog-title"
                    className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white"
                  >
                    {about.fullName.replace(/\n/g, " ")}
                  </h3>
                  <p className="mt-1 text-sm text-slate-300">
                    {about.cvRole} · {about.cvLocation} · {about.cvEmail}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCvModalOpen(false)}
                  aria-label="Tutup pratinjau CV"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 hover:text-white"
                >
                  <CloseIcon />
                </button>
              </div>

              <div className="mt-6 space-y-6">
                <div>
                  <h4 className="text-sm font-bold text-white">Ringkasan</h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {about.bio}
                  </p>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-white">Keahlian Utama</h4>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {about.cvSkills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <h4 className="text-sm font-bold text-white">Pendidikan</h4>
                    <ul className="mt-2.5 space-y-2.5">
                      {education.map((edu) => (
                        <li
                          key={edu.id}
                          className="rounded-xl border border-slate-800 bg-slate-900/70 p-3"
                        >
                          <p className="text-xs font-semibold text-blue-400">
                            {edu.period}
                          </p>
                          <p className="mt-0.5 text-sm font-semibold text-white">
                            {edu.institution}
                          </p>
                          <p className="text-xs text-slate-300">{edu.degree}</p>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-white">
                      Pengalaman Terbaru
                    </h4>
                    <ul className="mt-2.5 space-y-2.5">
                      {experience.slice(0, 3).map((exp) => (
                        <li
                          key={exp.id}
                          className="rounded-xl border border-slate-800 bg-slate-900/70 p-3"
                        >
                          <p className="text-xs font-semibold text-blue-400">
                            {exp.period}
                          </p>
                          <p className="mt-0.5 text-sm font-semibold text-white">
                            {exp.role}
                          </p>
                          <p className="text-xs text-slate-300">
                            {exp.organization}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-end gap-3 border-t border-slate-800 pt-5">
                {about.cvUrl && (
                  <a
                    href={about.cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
                  >
                    <span>Buka Dokumen CV</span>
                    <ExternalIcon className="w-4 h-4" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-100 hover:bg-slate-800"
                >
                  Cetak / Simpan PDF
                </button>
                <button
                  type="button"
                  onClick={() => setCvModalOpen(false)}
                  className="inline-flex min-h-[44px] items-center rounded-xl bg-slate-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
                >
                  Tutup
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
