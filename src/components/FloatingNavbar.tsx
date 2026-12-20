"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { NavbarMascot } from "@/components/Icons";
import { trackInteraction } from "@/lib/analytics";

export type NavSectionId = "home" | "about" | "portfolio" | "contact";

interface FloatingNavbarProps {
  activeSection: NavSectionId;
  isLightTheme: boolean;
  showMascot: boolean;
  onNavigate: (id: NavSectionId) => void;
}

const NAV_ITEMS: { id: NavSectionId; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "portfolio", label: "Portfolio" },
  { id: "contact", label: "Contact" },
];

export function FloatingNavbar({
  activeSection,
  isLightTheme,
  showMascot,
  onNavigate,
}: FloatingNavbarProps) {
  const prefersReduced = useReducedMotion();
  const [eyeShiftX, setEyeShiftX] = useState(0);

  useEffect(() => {
    if (prefersReduced || !showMascot) return;
    const handleMove = (e: MouseEvent) => {
      const normalized = (e.clientX / window.innerWidth - 0.5) * 4.4;
      setEyeShiftX(normalized);
    };
    window.addEventListener("mousemove", handleMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMove);
  }, [prefersReduced, showMascot]);

  return (
    <header className="fixed top-7 sm:top-8 left-0 right-0 z-50 flex justify-center px-3 pointer-events-none">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-lg focus:bg-blue-600 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white pointer-events-auto"
      >
        Lewati ke konten utama
      </a>

      <nav
        aria-label="Navigasi utama portofolio"
        className={`pointer-events-auto relative flex items-center gap-1 rounded-full px-1.5 py-1.5 backdrop-blur-md transition-colors duration-300 ${
          isLightTheme
            ? "bg-slate-900/12 border border-slate-900/15 shadow-[0_8px_28px_rgba(15,23,42,0.12)]"
            : "bg-slate-900/65 border border-white/15 shadow-[0_10px_32px_rgba(0,0,0,0.45)]"
        }`}
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                trackInteraction(`nav-${item.id}`, `Nav ${item.label}`, "cta");
                onNavigate(item.id);
              }}
              aria-current={isActive ? "page" : undefined}
              className={`relative z-10 inline-flex min-h-[44px] items-center justify-center rounded-full px-3.5 sm:px-5 text-xs sm:text-sm font-semibold transition-colors duration-200 ${
                isActive
                  ? "text-white"
                  : isLightTheme
                  ? "text-slate-800 hover:text-slate-950"
                  : "text-slate-200 hover:text-white"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="activeNavPill"
                  transition={
                    prefersReduced
                      ? { duration: 0.01 }
                      : { type: "spring", stiffness: 360, damping: 30 }
                  }
                  className="absolute inset-0 -z-10 rounded-full bg-[#2563EB] shadow-[0_4px_18px_rgba(37,99,235,0.45)]"
                >
                  {showMascot && (
                    <motion.span
                      initial={false}
                      animate={
                        prefersReduced
                          ? { y: 0 }
                          : { y: [0, -2.5, 0] }
                      }
                      transition={
                        prefersReduced
                          ? { duration: 0 }
                          : { duration: 2.8, repeat: Infinity, ease: "easeInOut" }
                      }
                      className="pointer-events-none absolute -top-[25px] left-1/2 -translate-x-1/2"
                    >
                      <NavbarMascot eyeShiftX={eyeShiftX} />
                    </motion.span>
                  )}
                </motion.span>
              )}
              <span>{item.label}</span>
            </a>
          );
        })}
      </nav>
    </header>
  );
}
