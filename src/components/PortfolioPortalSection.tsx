"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import {
  AwardItem,
  CertificateItem,
  ProjectItem,
} from "@/types/portfolio";
import { PortfolioTabKey } from "@/components/GlassFoldersSection";
import { TopographicBg } from "@/components/TopographicBg";
import {
  AwardIcon,
  CertificateIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  CodeIcon,
  ExternalIcon,
  ZoomSearchIcon,
} from "@/components/Icons";
import { trackInteraction } from "@/lib/analytics";

interface PortfolioPortalSectionProps {
  word: string;
  activeTab: PortfolioTabKey;
  onTabChange: (tab: PortfolioTabKey) => void;
  onLightStageChange?: (isLight: boolean) => void;
  projects: ProjectItem[];
  certificates: CertificateItem[];
  awards: AwardItem[];
}

const TABS: {
  key: PortfolioTabKey;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: "projects", label: "Projects", Icon: CodeIcon },
  { key: "certificates", label: "Certificates", Icon: CertificateIcon },
  { key: "awards", label: "Awards", Icon: AwardIcon },
];

export function PortfolioPortalSection({
  word,
  activeTab,
  onTabChange,
  onLightStageChange,
  projects,
  certificates,
  awards,
}: PortfolioPortalSectionProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const [isRevealed, setIsRevealed] = useState(Boolean(prefersReduced));
  const [wordHidden, setWordHidden] = useState(Boolean(prefersReduced));
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );
  const [selectedCert, setSelectedCert] = useState<CertificateItem | null>(
    null
  );
  const [selectedAward, setSelectedAward] = useState<AwardItem | null>(null);

  // Mouse drag-to-scroll state for horizontal carousel
  const dragState = useRef({
    active: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });
  const [isDragging, setIsDragging] = useState(false);

  // Deterministic viewport-rect progress so zoom stays 100% exact during scroll & folder jumps
  const scrollProgress = useMotionValue(prefersReduced ? 1 : 0);

  useEffect(() => {
    if (prefersReduced) {
      setIsRevealed(true);
      setWordHidden(true);
      return;
    }

    const update = () => {
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / scrollable));
      scrollProgress.set(p);

      const nowRevealed = p >= 0.44;
      setIsRevealed((prev) => (prev === nowRevealed ? prev : nowRevealed));
      const hideWord = p >= 0.54;
      setWordHidden((prev) => (prev === hideWord ? prev : hideWord));
      if (onLightStageChange) {
        onLightStageChange(p >= 0.4);
      }
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [prefersReduced, scrollProgress, onLightStageChange]);

  // 1. Giant white word zooms into the camera (0.02 -> 0.50)
  const wordScale = useTransform(scrollProgress, [0.02, 0.5], [1, 36]);
  const wordOpacity = useTransform(
    scrollProgress,
    [0, 0.06, 0.4, 0.52],
    [0.35, 1, 1, 0]
  );

  // 2. Light mode canvas emerges right at max zoom (0.34 -> 0.50) and stays 100% opaque to 1.00
  const lightWashOpacity = useTransform(scrollProgress, [0.34, 0.5], [0, 1]);
  const darkTopoOpacity = useTransform(scrollProgress, [0.28, 0.46], [1, 0]);

  // 3. Portfolio Showcase blooms directly INSIDE the max zoom viewport (0.44 -> 0.62),
  //    then stays pinned & interactive through 1.00 before flowing into Gallery
  const showcaseOpacity = useTransform(scrollProgress, [0.44, 0.62], [0, 1]);
  const showcaseScale = useTransform(scrollProgress, [0.44, 0.64], [0.88, 1]);
  const showcaseY = useTransform(scrollProgress, [0.44, 0.64], [24, 0]);

  const closeAnyModal = () => {
    setSelectedProject(null);
    setSelectedCert(null);
    setSelectedAward(null);
  };

  useEffect(() => {
    if (!selectedProject && !selectedCert && !selectedAward) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAnyModal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedProject, selectedCert, selectedAward]);

  useEffect(() => {
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: "auto" });
    }
  }, [activeTab]);

  const scrollCarousel = (dir: "prev" | "next") => {
    const el = trackRef.current;
    if (!el) return;
    const amount = Math.min(420, el.clientWidth * 0.85);
    el.scrollBy({
      left: dir === "next" ? amount : -amount,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    dragState.current = {
      active: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
    setIsDragging(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragState.current.active || !trackRef.current) return;
    const x = e.pageX - trackRef.current.offsetLeft;
    const delta = x - dragState.current.startX;
    if (Math.abs(delta) > 6) {
      dragState.current.moved = true;
    }
    trackRef.current.scrollLeft = dragState.current.scrollLeft - delta * 1.15;
  };

  const endMouseDrag = () => {
    dragState.current.active = false;
    setIsDragging(false);
    window.setTimeout(() => {
      dragState.current.moved = false;
    }, 60);
  };

  const currentCount =
    activeTab === "projects"
      ? projects.length
      : activeTab === "certificates"
      ? certificates.length
      : awards.length;

  const showcaseContent = (
    <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col px-5 sm:px-8 pt-24 pb-8 sm:pt-28 sm:pb-10">
      <h2 id="portfolio-heading" className="sr-only">
        Portofolio Projects, Certificates, dan Awards
      </h2>

      {/* Segmented 3-Tab Switcher Card Bar */}
      <div
        role="tablist"
        aria-label="Kategori Portofolio"
        className="mx-auto grid w-full max-w-2xl grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_12px_32px_rgba(15,23,42,0.08)]"
      >
        {TABS.map(({ key, label, Icon }) => {
          const isActive = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                onTabChange(key);
                trackInteraction(`tab-${key}`, `Tab ${label}`, "cta");
              }}
              className={`relative z-10 flex min-h-[56px] sm:min-h-[60px] flex-col items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                isActive
                  ? "text-white"
                  : "text-slate-700 hover:bg-slate-50 hover:text-slate-950"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="portfolioTabPill"
                  transition={
                    prefersReduced
                      ? { duration: 0.01 }
                      : { type: "spring", stiffness: 360, damping: 30 }
                  }
                  className="absolute inset-0 -z-10 rounded-xl bg-[#2563EB] shadow-[0_6px_18px_rgba(37,99,235,0.35)]"
                />
              )}
              <Icon className="w-5 h-5" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Horizontal Scrollable & Draggable Carousel */}
      <div className="relative mt-7 sm:mt-10">
        {currentCount > 1 && (
          <>
            <button
              type="button"
              onClick={() => scrollCarousel("prev")}
              aria-label="Geser kartu portofolio ke kiri"
              className="hidden sm:inline-flex absolute -left-3 lg:-left-5 top-1/2 z-20 h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-[#2563EB] text-white shadow-[0_8px_22px_rgba(37,99,235,0.4)] transition-colors hover:bg-[#1D4ED8] active:scale-95"
            >
              <ChevronLeftIcon />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel("next")}
              aria-label="Geser kartu portofolio ke kanan"
              className="hidden sm:inline-flex absolute -right-3 lg:-right-5 top-1/2 z-20 h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-[#2563EB] text-white shadow-[0_8px_22px_rgba(37,99,235,0.4)] transition-colors hover:bg-[#1D4ED8] active:scale-95"
            >
              <ChevronRightIcon />
            </button>
          </>
        )}

        {currentCount === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-base font-semibold text-slate-900">
              Belum ada item di kategori ini
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Tambahkan karya, sertifikat, atau penghargaan baru melalui Panel Admin.
            </p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              <div
                ref={trackRef}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={endMouseDrag}
                onMouseLeave={endMouseDrag}
                className={`no-scrollbar flex gap-6 overflow-x-auto pb-5 pt-2 px-2 select-none ${
                  isDragging ? "cursor-grabbing" : "cursor-grab scroll-smooth"
                }`}
              >
                {activeTab === "projects" &&
                  projects.map((proj) => (
                    <article
                      key={proj.id}
                      className="flex w-[84vw] sm:w-[340px] lg:w-[356px] shrink-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_8px_26px_rgba(15,23,42,0.06)] transition-transform duration-200 hover:-translate-y-1"
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                        <img
                          src={proj.image}
                          alt={`Pratinjau proyek ${proj.title}`}
                          width={640}
                          height={400}
                          draggable={false}
                          className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                        />
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="font-display text-lg font-bold text-slate-900">
                          {proj.title}
                        </h3>
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
                          {proj.shortDesc}
                        </p>
                        <div className="mt-4 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              if (dragState.current.moved) return;
                              trackInteraction(proj.id, proj.title, "project");
                              setSelectedProject(proj);
                            }}
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
                          >
                            <span>Details</span>
                            <span aria-hidden="true">-&gt;</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}

                {activeTab === "certificates" &&
                  certificates.map((cert) => (
                    <article
                      key={cert.id}
                      className="group flex w-[84vw] sm:w-[340px] lg:w-[356px] shrink-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_8px_26px_rgba(15,23,42,0.06)]"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (dragState.current.moved) return;
                          trackInteraction(cert.id, cert.title, "certificate");
                          setSelectedCert(cert);
                        }}
                        className="relative aspect-[10/7] w-full overflow-hidden rounded-xl bg-slate-100 text-left"
                        aria-label={`Lihat sertifikat ${cert.title}`}
                      >
                        <img
                          src={cert.image}
                          alt={cert.title}
                          width={500}
                          height={350}
                          draggable={false}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/55 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
                          <span className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white shadow-lg">
                            <ZoomSearchIcon className="w-4 h-4" />
                            <span>View Certificate</span>
                          </span>
                        </div>
                      </button>
                      <div className="mt-3 flex items-center justify-between gap-2 px-1">
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-bold text-slate-900">
                            {cert.title}
                          </h3>
                          <p className="truncate text-xs text-slate-600">
                            {cert.issuer} · {cert.date}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            trackInteraction(cert.id, cert.title, "certificate");
                            setSelectedCert(cert);
                          }}
                          className="shrink-0 sm:hidden inline-flex min-h-[44px] items-center rounded-lg bg-[#2563EB] px-3 text-xs font-semibold text-white"
                        >
                          Lihat
                        </button>
                      </div>
                    </article>
                  ))}

                {activeTab === "awards" &&
                  awards.map((award) => (
                    <article
                      key={award.id}
                      className="group flex w-[84vw] sm:w-[340px] lg:w-[356px] shrink-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_8px_26px_rgba(15,23,42,0.06)]"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (dragState.current.moved) return;
                          trackInteraction(award.id, award.title, "award");
                          setSelectedAward(award);
                        }}
                        className="relative aspect-[10/7] w-full overflow-hidden rounded-xl bg-slate-900 text-left"
                        aria-label={`Lihat penghargaan ${award.title}`}
                      >
                        <img
                          src={award.image}
                          alt={award.title}
                          width={500}
                          height={350}
                          draggable={false}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/55 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
                          <span className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white shadow-lg">
                            <ZoomSearchIcon className="w-4 h-4" />
                            <span>View Certificate</span>
                          </span>
                        </div>
                      </button>
                      <div className="mt-3 flex items-center justify-between gap-2 px-1">
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-bold text-slate-900">
                            {award.title}
                          </h3>
                          <p className="truncate text-xs text-slate-600">
                            {award.rank} · {award.organizer}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            trackInteraction(award.id, award.title, "award");
                            setSelectedAward(award);
                          }}
                          className="shrink-0 sm:hidden inline-flex min-h-[44px] items-center rounded-lg bg-[#2563EB] px-3 text-xs font-semibold text-white"
                        >
                          Lihat
                        </button>
                      </div>
                    </article>
                  ))}
              </div>

              {/* Mobile Carousel Controls */}
              {currentCount > 1 && (
                <div className="mt-2 flex items-center justify-center gap-3 sm:hidden">
                  <button
                    type="button"
                    onClick={() => scrollCarousel("prev")}
                    aria-label="Geser ke kiri"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#2563EB] text-white"
                  >
                    <ChevronLeftIcon />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollCarousel("next")}
                    aria-label="Geser ke kanan"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#2563EB] text-white"
                  >
                    <ChevronRightIcon />
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );

  return (
    <>
      {prefersReduced ? (
        <section
          id="portfolio"
          aria-labelledby="portfolio-heading"
          className="relative bg-[#F8FAFC] text-slate-900"
        >
          <TopographicBg variant="light" />
          {showcaseContent}
        </section>
      ) : (
        <section
          ref={stageRef}
          aria-labelledby="portfolio-heading"
          className="relative h-[230vh] w-full bg-[#060A14]"
        >
          {/* Anchor placed precisely at the settled max-zoom reveal point (scrollYProgress ~ 0.82) */}
          <div
            id="portfolio"
            aria-hidden="true"
            className="pointer-events-none absolute top-[106vh] left-0 h-1 w-full"
          />

          <div className="sticky top-0 flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#060A14]">
            {/* Dark Topographic Layer */}
            <motion.div
              style={{ opacity: darkTopoOpacity }}
              className="absolute inset-0 z-0"
            >
              <TopographicBg variant="dark" />
            </motion.div>

            {/* Giant Zooming "PORTOFOLIO" Display Word (unmounted cleanly once max-zoom light mode takes over) */}
            {!wordHidden && (
              <motion.div
                style={{ scale: wordScale, opacity: wordOpacity }}
                className="pointer-events-none relative z-10 flex items-center justify-center px-4 will-change-transform origin-center"
              >
                <span className="font-display font-black uppercase tracking-tight text-white select-none text-[clamp(3.2rem,14vw,11.5rem)] leading-none whitespace-nowrap">
                  {word}
                </span>
              </motion.div>
            )}

            {/* Light Mode Topographic Canvas Emerging at Max Zoom */}
            <motion.div
              aria-hidden="true"
              style={{ opacity: lightWashOpacity }}
              className="pointer-events-none absolute inset-0 z-20 bg-[#F8FAFC]"
            >
              <TopographicBg variant="light" />
            </motion.div>

            {/* Portfolio Showcase Emerging DIRECTLY INSIDE THE MAX ZOOM Frame */}
            <motion.div
              style={{
                opacity: showcaseOpacity,
                scale: showcaseScale,
                y: showcaseY,
                pointerEvents: isRevealed ? "auto" : "none",
              }}
              aria-hidden={!isRevealed}
              className="absolute inset-0 z-30 flex items-center justify-center text-slate-900 will-change-transform"
            >
              {showcaseContent}
            </motion.div>
          </div>
        </section>
      )}

      {/* Project Detail Modal */}
      <AnimatePresence>
        {selectedProject && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/75 p-4"
            onClick={closeAnyModal}
          >
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[88vh] w-full max-w-2xl overflow-y-auto custom-scrollbar rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl"
            >
              <div className="relative aspect-[16/10] w-full bg-slate-100">
                <img
                  src={selectedProject.image}
                  alt={selectedProject.title}
                  width={960}
                  height={600}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={closeAnyModal}
                  aria-label="Tutup detail proyek"
                  className="absolute top-4 right-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-slate-950/80 text-white hover:bg-slate-950"
                >
                  <CloseIcon />
                </button>
              </div>
              <div className="p-6 sm:p-8">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#1D4ED8]">
                  {selectedProject.role} · {selectedProject.year}
                </p>
                <h3
                  id="project-modal-title"
                  className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-950"
                >
                  {selectedProject.title}
                </h3>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-700">
                  {selectedProject.fullDesc}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {selectedProject.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="rounded-lg border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-800"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-5">
                  {selectedProject.demoUrl && (
                    <a
                      href={selectedProject.demoUrl}
                      target={
                        selectedProject.demoUrl.startsWith("http")
                          ? "_blank"
                          : undefined
                      }
                      rel={
                        selectedProject.demoUrl.startsWith("http")
                          ? "noopener noreferrer"
                          : undefined
                      }
                      onClick={
                        selectedProject.demoUrl.startsWith("#")
                          ? closeAnyModal
                          : undefined
                      }
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
                    >
                      <span>Buka Live Demo</span>
                      <ExternalIcon className="w-4 h-4" />
                    </a>
                  )}
                  {selectedProject.repoUrl && (
                    <a
                      href={selectedProject.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                    >
                      <span>Lihat Repository</span>
                      <ExternalIcon className="w-4 h-4" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={closeAnyModal}
                    className="ml-auto inline-flex min-h-[44px] items-center rounded-xl bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-200"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Certificate / Award Lightbox Modal */}
      <AnimatePresence>
        {(selectedCert || selectedAward) && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightbox-title"
            className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/80 p-4"
            onClick={closeAnyModal}
          >
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-3xl overflow-y-auto custom-scrollbar rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 text-slate-900 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 pb-4">
                <div>
                  <h3
                    id="lightbox-title"
                    className="font-display text-xl sm:text-2xl font-bold text-slate-950"
                  >
                    {selectedCert ? selectedCert.title : selectedAward?.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    {selectedCert
                      ? `${selectedCert.issuer} · ${selectedCert.date} · ID: ${selectedCert.credentialId}`
                      : `${selectedAward?.rank} · ${selectedAward?.organizer} · ${selectedAward?.date}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeAnyModal}
                  aria-label="Tutup pratinjau sertifikat"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100"
                >
                  <CloseIcon />
                </button>
              </div>
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                <img
                  src={selectedCert ? selectedCert.image : selectedAward!.image}
                  alt={selectedCert ? selectedCert.title : selectedAward!.title}
                  width={1000}
                  height={700}
                  className="h-auto w-full object-contain"
                />
              </div>
              {selectedAward?.description && (
                <p className="mt-4 text-sm leading-relaxed text-slate-700">
                  {selectedAward.description}
                </p>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
