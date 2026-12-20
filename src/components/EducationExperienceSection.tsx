"use client";

import React, { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { EducationItem, ExperienceItem } from "@/types/portfolio";
import { TopographicBg } from "@/components/TopographicBg";

interface EducationExperienceSectionProps {
  education: EducationItem[];
  experience: ExperienceItem[];
}

export function EducationExperienceSection({
  education,
  experience,
}: EducationExperienceSectionProps) {
  const prefersReduced = useReducedMotion();
  const [activeEduId, setActiveEduId] = useState<string | null>(
    education[0]?.id ?? null
  );
  const expScrollRef = useRef<HTMLDivElement>(null);

  const scrollExperience = (direction: "up" | "down") => {
    const el = expScrollRef.current;
    if (!el) return;
    el.scrollBy({
      top: direction === "down" ? 180 : -180,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  };

  return (
    <section
      id="experience"
      aria-labelledby="edu-exp-heading"
      className="relative bg-[#060A14] py-16 sm:py-24 text-slate-50"
    >
      <TopographicBg variant="dark" />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <h2 id="edu-exp-heading" className="sr-only">
          Pendidikan dan Pengalaman
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-14 items-start">
          {/* Left Column: Education */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
          >
            <div className="mb-7 flex items-center justify-between">
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Education
              </h3>
              <span className="text-xs font-medium text-slate-400">
                {education.length} riwayat
              </span>
            </div>

            {education.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-700 bg-[#0D1322] p-8 text-center text-sm text-slate-300">
                Belum ada data pendidikan. Tambahkan melalui Panel Admin.
              </div>
            ) : (
              <div className="space-y-5">
                {education.map((edu, index) => {
                  const isHighlighted =
                    activeEduId === edu.id || (activeEduId === null && index === 0);
                  return (
                    <button
                      key={edu.id}
                      type="button"
                      onClick={() => setActiveEduId(edu.id)}
                      className={`group flex w-full items-start gap-4 text-left rounded-2xl border p-5 sm:p-6 transition-all duration-200 ${
                        isHighlighted
                          ? "border-blue-500/70 bg-[#0E1629] shadow-[0_12px_34px_rgba(0,0,0,0.45)]"
                          : "border-slate-800/90 bg-[#0A101E] opacity-85 hover:opacity-100 hover:border-slate-600"
                      }`}
                    >
                      {/* Number Badge */}
                      <span
                        className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                          isHighlighted
                            ? "bg-white text-slate-950"
                            : "bg-slate-800 text-slate-200 group-hover:bg-slate-700"
                        }`}
                      >
                        {index + 1}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              style={{ backgroundColor: edu.badgeColor }}
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold text-white"
                              aria-hidden="true"
                            >
                              {edu.badgeText}
                            </span>
                            <span className="font-semibold text-base sm:text-lg text-white truncate">
                              {edu.institution}
                            </span>
                          </div>
                          <span className="shrink-0 rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-medium text-slate-200">
                            {edu.period}
                          </span>
                        </div>

                        <p className="mt-3.5 text-base font-bold text-slate-100">
                          {edu.degree}
                        </p>
                        <p className="mt-1.5 text-xs sm:text-sm text-slate-300">
                          {edu.faculty} · {edu.level}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </motion.div>

          {/* Right Column: Experience (Vertical Scrollable List with Top/Bottom Fade Mask) */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, delay: 0.08 }}
          >
            <div className="mb-4 flex items-center justify-between gap-4">
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Experience
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollExperience("up")}
                  aria-label="Gulir daftar pengalaman ke atas"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-200 hover:border-blue-500 hover:text-white"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                    <polyline points="18 15 12 9 6 15" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => scrollExperience("down")}
                  aria-label="Gulir daftar pengalaman ke bawah"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-200 hover:border-blue-500 hover:text-white"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
              </div>
            </div>

            {experience.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-700 bg-[#0D1322] p-8 text-center text-sm text-slate-300">
                Belum ada data pengalaman. Tambahkan melalui Panel Admin.
              </div>
            ) : (
              <div
                ref={expScrollRef}
                tabIndex={0}
                aria-label="Daftar pengalaman kerja dan organisasi yang dapat digulir"
                className="experience-scroll-mask custom-scrollbar max-h-[450px] overflow-y-auto space-y-4 py-7 pr-2"
              >
                {experience.map((exp, index) => (
                  <article
                    key={exp.id}
                    className="group flex items-start gap-4 rounded-2xl border border-slate-800/90 bg-[#0D1425] p-5 transition-colors duration-200 hover:border-blue-500/60 hover:bg-[#111A30]"
                  >
                    <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-slate-100 group-hover:bg-[#2563EB] group-hover:text-white transition-colors">
                      {index + 1}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            style={{ backgroundColor: exp.badgeColor }}
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold text-white"
                            aria-hidden="true"
                          >
                            {exp.badgeText}
                          </span>
                          <span className="font-semibold text-base text-white truncate">
                            {exp.organization}
                          </span>
                        </div>
                        <span className="shrink-0 rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-medium text-slate-200">
                          {exp.period}
                        </span>
                      </div>

                      <p className="mt-3 text-sm sm:text-base font-bold text-slate-100">
                        {exp.role}
                      </p>
                      <p className="mt-1 text-xs sm:text-sm text-slate-300">
                        {exp.location} · {exp.category}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
