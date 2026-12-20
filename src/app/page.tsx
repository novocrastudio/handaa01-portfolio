"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { usePortfolio } from "@/components/PortfolioProvider";
import { FloatingNavbar, NavSectionId } from "@/components/FloatingNavbar";
import { HeroSection } from "@/components/HeroSection";
import { AboutSection } from "@/components/AboutSection";
import { EducationExperienceSection } from "@/components/EducationExperienceSection";
import {
  GlassFoldersSection,
  PortfolioTabKey,
} from "@/components/GlassFoldersSection";
import { PortfolioPortalSection } from "@/components/PortfolioPortalSection";
import { PhotoCollageSection } from "@/components/PhotoCollageSection";
import { ContactGuestbookSection } from "@/components/ContactGuestbookSection";
import { AdminLockModal } from "@/components/AdminLockModal";
import {
  trackPageView,
  trackSectionView,
  updateSessionHeartbeat,
} from "@/lib/analytics";

export default function HomePage() {
  const { data, comments, submitComment, submitMessage } = usePortfolio();

  const [activeNav, setActiveNav] = useState<NavSectionId>("home");
  const [isLightTheme, setIsLightTheme] = useState(false);
  const [portalInLight, setPortalInLight] = useState(false);
  const [portfolioTab, setPortfolioTab] = useState<PortfolioTabKey>("projects");
  const [lockModalOpen, setLockModalOpen] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);

  // Smooth scrolling via Lenis (disabled automatically if user prefers reduced motion)
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      prevent: (node) =>
        Boolean(node.closest(".custom-scrollbar, [role='dialog']")),
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Record real local visitor analytics (pageview + heartbeat + section visibility)
  useEffect(() => {
    trackPageView();
    const heartbeat = window.setInterval(() => {
      updateSessionHeartbeat();
    }, 8000);

    const sectionIds = [
      "home",
      "about",
      "experience",
      "folders",
      "portfolio",
      "gallery",
      "contact",
    ];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.target.id) {
            trackSectionView(entry.target.id);
          }
        });
      },
      { threshold: 0.25 }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      window.clearInterval(heartbeat);
      observer.disconnect();
    };
  }, []);

  // Sync floating navbar active indicator & dark/light navbar appearance to scroll position
  useEffect(() => {
    const handleScroll = () => {
      const midY = window.innerHeight * 0.42;
      const portfolioEl = document.getElementById("portfolio");
      const galleryEl = document.getElementById("gallery");
      const contactEl = document.getElementById("contact");
      const aboutEl = document.getElementById("about");

      if (contactEl && contactEl.getBoundingClientRect().top <= midY) {
        setActiveNav("contact");
        setIsLightTheme(true);
      } else if (galleryEl && galleryEl.getBoundingClientRect().top <= midY) {
        setActiveNav("portfolio");
        setIsLightTheme(true);
      } else if (portfolioEl && portfolioEl.getBoundingClientRect().top <= midY) {
        setActiveNav("portfolio");
        setIsLightTheme(true);
      } else if (aboutEl && aboutEl.getBoundingClientRect().top <= midY) {
        setActiveNav("about");
        setIsLightTheme(false);
      } else {
        setActiveNav("home");
        setIsLightTheme(false);
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = useCallback((id: NavSectionId) => {
    const el = document.getElementById(id);
    if (!el) return;
    setActiveNav(id);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: 0 });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const handleSelectFolderCategory = useCallback(
    (tab: PortfolioTabKey) => {
      setPortfolioTab(tab);
      scrollToSection("portfolio");
    },
    [scrollToSection]
  );

  return (
    <div className="relative min-h-screen w-full overflow-x-clip">
      <FloatingNavbar
        activeSection={portalInLight && activeNav === "about" ? "portfolio" : activeNav}
        isLightTheme={isLightTheme || portalInLight}
        showMascot={data.site.showMascot}
        onNavigate={scrollToSection}
      />

      <main id="main-content">
        {/* Dark Mode Chapters */}
        <HeroSection hero={data.hero} />

        <AboutSection
          about={data.about}
          education={data.education}
          experience={data.experience}
          onJumpToProjects={() => handleSelectFolderCategory("projects")}
        />

        <EducationExperienceSection
          education={data.education}
          experience={data.experience}
        />

        <GlassFoldersSection
          projects={data.projects}
          certificates={data.certificates}
          awards={data.awards}
          onSelectCategory={handleSelectFolderCategory}
        />

        {/* Unified Zoom-Through Transition: Portfolio Blooms Directly Inside Max Zoom */}
        <PortfolioPortalSection
          word={data.site.zoomTransitionWord}
          activeTab={portfolioTab}
          onTabChange={setPortfolioTab}
          onLightStageChange={setPortalInLight}
          projects={data.projects}
          certificates={data.certificates}
          awards={data.awards}
        />

        {/* Horizontally Scrollable / Draggable Tilted Gallery Strip Before Contact */}
        <PhotoCollageSection gallery={data.gallery} />

        <ContactGuestbookSection
          contact={data.contact}
          footerText={data.site.footerText}
          comments={comments}
          onSubmitComment={submitComment}
          onSubmitMessage={submitMessage}
          onOpenAdminLock={() => setLockModalOpen(true)}
        />
      </main>

      <AdminLockModal
        open={lockModalOpen}
        onClose={() => setLockModalOpen(false)}
      />
    </div>
  );
}
