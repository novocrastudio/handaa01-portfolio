"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  AwardItem,
  CertificateItem,
  ProjectItem,
} from "@/types/portfolio";
import { TopographicBg } from "@/components/TopographicBg";
import { trackInteraction } from "@/lib/analytics";

export type PortfolioTabKey = "projects" | "certificates" | "awards";

interface GlassFoldersSectionProps {
  projects: ProjectItem[];
  certificates: CertificateItem[];
  awards: AwardItem[];
  onSelectCategory: (tab: PortfolioTabKey) => void;
}

interface FolderConfig {
  key: PortfolioTabKey;
  label: string;
  count: number;
  previews: { id: string; image: string; title: string }[];
}

export function GlassFoldersSection({
  projects,
  certificates,
  awards,
  onSelectCategory,
}: GlassFoldersSectionProps) {
  const prefersReduced = useReducedMotion();
  const [activeFolder, setActiveFolder] = useState<PortfolioTabKey | null>(null);

  const folders: FolderConfig[] = [
    {
      key: "projects",
      label: "Projects",
      count: projects.length,
      previews: projects.slice(0, 3).map((p) => ({
        id: p.id,
        image: p.image,
        title: p.title,
      })),
    },
    {
      key: "certificates",
      label: "Certificates",
      count: certificates.length,
      previews: certificates.slice(0, 3).map((c) => ({
        id: c.id,
        image: c.image,
        title: c.title,
      })),
    },
    {
      key: "awards",
      label: "Awards",
      count: awards.length,
      previews: awards.slice(0, 3).map((a) => ({
        id: a.id,
        image: a.image,
        title: a.title,
      })),
    },
  ];

  return (
    <section
      id="folders"
      aria-label="Ringkasan Arsip Portofolio"
      className="relative bg-[#060A14] py-20 sm:py-28 text-slate-50"
    >
      <TopographicBg variant="dark" />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8 lg:gap-10">
          {folders.map((folder) => {
            const isOpen = activeFolder === folder.key;
            return (
              <div
                key={folder.key}
                className="flex flex-col items-center"
              >
                <button
                  type="button"
                  onMouseEnter={() => setActiveFolder(folder.key)}
                  onMouseLeave={() => setActiveFolder(null)}
                  onFocus={() => setActiveFolder(folder.key)}
                  onBlur={() => setActiveFolder(null)}
                  onClick={() => {
                    trackInteraction(
                      `folder-${folder.key}`,
                      `Folder ${folder.label}`,
                      "cta"
                    );
                    onSelectCategory(folder.key);
                  }}
                  aria-label={`Buka kategori ${folder.label} (${folder.count} item)`}
                  className="group relative w-full max-w-[320px] pt-14 text-left [perspective:1100px] focus-visible:rounded-2xl"
                >
                  {/* Back Folder Housing + Top Left Tab */}
                  <div className="relative h-[205px] w-full">
                    {/* Folder Tab Ear */}
                    <div
                      aria-hidden="true"
                      className="absolute -top-6 left-0 h-8 w-[42%] rounded-t-2xl border-t border-l border-r border-slate-700/80 bg-[#131B2E]"
                    />

                    {/* Back Interior Plate */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 rounded-2xl rounded-tl-none border border-slate-700/75 bg-gradient-to-b from-[#11192C] to-[#0A101E] shadow-[0_22px_50px_rgba(0,0,0,0.55)]"
                    />

                    {/* Fan-Out Preview Cards Inside the Folder */}
                    <div className="pointer-events-none absolute inset-x-3 top-2 bottom-4 flex items-start justify-center">
                      {folder.previews.map((item, idx) => {
                        const restOffsets = [
                          { x: -16, y: 12, rotate: -5, z: 10 },
                          { x: 0, y: 4, rotate: 0, z: 20 },
                          { x: 16, y: 14, rotate: 5, z: 15 },
                        ];
                        const openOffsets = [
                          { x: -56, y: -56, rotate: -14, z: 10 },
                          { x: 0, y: -74, rotate: 0, z: 30 },
                          { x: 56, y: -52, rotate: 14, z: 15 },
                        ];
                        const rest = restOffsets[idx] ?? restOffsets[1];
                        const open = openOffsets[idx] ?? openOffsets[1];

                        return (
                          <motion.div
                            key={item.id}
                            animate={
                              isOpen
                                ? {
                                    x: open.x,
                                    y: open.y,
                                    rotate: open.rotate,
                                    scale: 1.04,
                                  }
                                : {
                                    x: rest.x,
                                    y: rest.y,
                                    rotate: rest.rotate,
                                    scale: 0.94,
                                  }
                            }
                            transition={
                              prefersReduced
                                ? { duration: 0.01 }
                                : {
                                    type: "spring",
                                    stiffness: 280,
                                    damping: 22,
                                    delay: idx * 0.03,
                                  }
                            }
                            style={{ zIndex: rest.z }}
                            className="absolute top-0 h-[112px] w-[162px] overflow-hidden rounded-xl border border-white/20 bg-slate-900 shadow-[0_14px_28px_rgba(0,0,0,0.5)]"
                          >
                            <img
                              src={item.image}
                              alt=""
                              width={324}
                              height={224}
                              className="h-full w-full object-cover"
                            />
                          </motion.div>
                        );
                      })}
                    </div>

                    {/* Front Translucent 3D Glass Folder Flap (2nd deliberate R-10 glass accent) */}
                    <motion.div
                      animate={
                        isOpen
                          ? { rotateX: -26, y: 6 }
                          : { rotateX: 0, y: 0 }
                      }
                      transition={
                        prefersReduced
                          ? { duration: 0.01 }
                          : { type: "spring", stiffness: 260, damping: 24 }
                      }
                      style={{ transformOrigin: "bottom center" }}
                      className="absolute inset-x-0 bottom-0 z-40 flex h-[152px] flex-col justify-end rounded-2xl border border-white/15 bg-gradient-to-b from-slate-700/45 via-slate-900/75 to-slate-950/92 p-6 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_14px_34px_rgba(0,0,0,0.5)]"
                    >
                      <div className="flex items-end justify-between gap-4">
                        <div>
                          <span className="block font-display text-3xl font-extrabold leading-none text-white">
                            {folder.count}
                          </span>
                          <span className="mt-1.5 block text-sm font-medium text-slate-200">
                            {folder.label}
                          </span>
                        </div>
                        <span
                          aria-hidden="true"
                          className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-3 py-1.5"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-slate-200" />
                          <span className="h-1.5 w-1.5 rounded-full bg-slate-200" />
                          <span className="h-1.5 w-1.5 rounded-full bg-slate-200" />
                        </span>
                      </div>
                    </motion.div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
