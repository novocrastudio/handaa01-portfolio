"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { GalleryItem } from "@/types/portfolio";
import { TopographicBg } from "@/components/TopographicBg";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
} from "@/components/Icons";

interface PhotoCollageSectionProps {
  gallery: GalleryItem[];
}

interface ScatterSlot {
  x: number;
  y: number;
  w: number;
  aspect: "portrait" | "landscape";
  rotate: number;
  z: number;
}

// Organic multi-level scattered constellation (repeats cleanly rightward for any number of items)
const DESKTOP_SLOTS: ScatterSlot[] = [
  { x: 48, y: 38, w: 245, aspect: "portrait", rotate: -7, z: 12 },
  { x: 265, y: 270, w: 285, aspect: "landscape", rotate: 5, z: 16 },
  { x: 520, y: 24, w: 275, aspect: "landscape", rotate: -4, z: 14 },
  { x: 755, y: 225, w: 235, aspect: "portrait", rotate: 7, z: 18 },
  { x: 995, y: 52, w: 290, aspect: "landscape", rotate: -6, z: 15 },
  { x: 1245, y: 268, w: 265, aspect: "landscape", rotate: 4, z: 13 },
];

const DESKTOP_CLUSTER_STRIDE = 1490;

const MOBILE_SLOTS: ScatterSlot[] = [
  { x: 20, y: 20, w: 175, aspect: "portrait", rotate: -6, z: 12 },
  { x: 175, y: 195, w: 205, aspect: "landscape", rotate: 5, z: 16 },
  { x: 355, y: 18, w: 200, aspect: "landscape", rotate: -4, z: 14 },
  { x: 525, y: 168, w: 172, aspect: "portrait", rotate: 6, z: 18 },
  { x: 690, y: 30, w: 210, aspect: "landscape", rotate: -5, z: 15 },
  { x: 865, y: 198, w: 195, aspect: "landscape", rotate: 4, z: 13 },
];

const MOBILE_CLUSTER_STRIDE = 1045;

function getScatterPosition(index: number, isMobile: boolean): ScatterSlot {
  const slots = isMobile ? MOBILE_SLOTS : DESKTOP_SLOTS;
  const stride = isMobile ? MOBILE_CLUSTER_STRIDE : DESKTOP_CLUSTER_STRIDE;
  const cluster = Math.floor(index / slots.length);
  const slot = slots[index % slots.length];
  return {
    ...slot,
    x: slot.x + cluster * stride,
  };
}

export function PhotoCollageSection({ gallery }: PhotoCollageSectionProps) {
  const prefersReduced = useReducedMotion();
  const sliderRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<GalleryItem | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const dragRef = useRef({
    active: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  if (gallery.length === 0) return null;

  const placed = gallery.map((item, idx) => ({
    item,
    pos: getScatterPosition(idx, isMobile),
  }));

  const maxRight = placed.reduce(
    (max, entry) => Math.max(max, entry.pos.x + entry.pos.w),
    0
  );
  const canvasWidth = Math.max(
    isMobile ? 640 : 1560,
    maxRight + (isMobile ? 48 : 80)
  );
  const canvasHeight = isMobile ? 475 : 635;

  const slideBy = (dir: "prev" | "next") => {
    const el = sliderRef.current;
    if (!el) return;
    const step = Math.min(480, el.clientWidth * 0.72);
    el.scrollBy({
      left: dir === "next" ? step : -step,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  };

  const onMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = sliderRef.current;
    if (!el) return;
    dragRef.current = {
      active: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
    setIsDragging(true);
  };

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || !sliderRef.current) return;
    const x = e.pageX - sliderRef.current.offsetLeft;
    const delta = x - dragRef.current.startX;
    if (Math.abs(delta) > 6) {
      dragRef.current.moved = true;
    }
    sliderRef.current.scrollLeft = dragRef.current.scrollLeft - delta * 1.25;
  };

  const endDrag = () => {
    dragRef.current.active = false;
    setIsDragging(false);
    window.setTimeout(() => {
      dragRef.current.moved = false;
    }, 60);
  };

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="relative bg-[#F8FAFC] py-14 sm:py-20 text-slate-900"
    >
      <TopographicBg variant="light" />

      {/* Minimal Header + Horizontal Navigation Controls */}
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2
              id="gallery-heading"
              className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950"
            >
              Dokumentasi & Momen
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              Geser kolase ke samping (seret atau pakai panah) untuk melihat seluruh {gallery.length} momen tanpa terpotong.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => slideBy("prev")}
              aria-label="Geser galeri foto ke kiri"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#2563EB] text-white shadow-[0_6px_18px_rgba(37,99,235,0.32)] transition-colors hover:bg-[#1D4ED8] active:scale-95"
            >
              <ChevronLeftIcon />
            </button>
            <button
              type="button"
              onClick={() => slideBy("next")}
              aria-label="Geser galeri foto ke kanan"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#2563EB] text-white shadow-[0_6px_18px_rgba(37,99,235,0.32)] transition-colors hover:bg-[#1D4ED8] active:scale-95"
            >
              <ChevronRightIcon />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontally Draggable & Scrollable Organic Scattered Collage Canvas */}
      <div className="relative z-10 mt-4">
        <div
          ref={sliderRef}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={endDrag}
          onMouseLeave={endDrag}
          tabIndex={0}
          aria-label="Kolase foto acak yang dapat digeser ke samping"
          className={`no-scrollbar w-full overflow-x-auto select-none ${
            isDragging ? "cursor-grabbing" : "cursor-grab scroll-smooth"
          }`}
        >
          <div
            style={{
              width: `${canvasWidth}px`,
              height: `${canvasHeight}px`,
            }}
            className="relative mx-auto"
          >
            {placed.map(({ item, pos }, idx) => {
              const tilt = prefersReduced ? 0 : pos.rotate;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  initial={
                    prefersReduced
                      ? false
                      : { opacity: 0, scale: 0.78, rotate: tilt * 1.4 }
                  }
                  whileInView={{ opacity: 1, scale: 1, rotate: tilt }}
                  viewport={{ once: true, amount: 0.15 }}
                  whileHover={
                    prefersReduced
                      ? undefined
                      : { scale: 1.05, rotate: 0, zIndex: 40 }
                  }
                  transition={{
                    type: "spring",
                    stiffness: 240,
                    damping: 22,
                    delay: Math.min(0.24, (idx % 6) * 0.045),
                  }}
                  style={{
                    left: `${pos.x}px`,
                    top: `${pos.y}px`,
                    width: `${pos.w}px`,
                    zIndex: pos.z,
                  }}
                  onClick={() => {
                    if (dragRef.current.moved) return;
                    setSelected(item);
                  }}
                  aria-label={`Perbesar foto ${item.caption}`}
                  className="group absolute overflow-hidden rounded-2xl border-4 border-white bg-white text-left shadow-[0_18px_42px_rgba(15,23,42,0.16)] focus-visible:z-50"
                >
                  <div
                    className={`${
                      pos.aspect === "portrait"
                        ? "aspect-[3/3.6]"
                        : "aspect-[4/3]"
                    } w-full overflow-hidden bg-slate-100`}
                  >
                    <img
                      src={item.image}
                      alt={item.caption}
                      width={640}
                      height={480}
                      draggable={false}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="bg-white px-3 py-2.5">
                    <p className="truncate text-xs sm:text-sm font-bold text-slate-900">
                      {item.caption}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-slate-600">
                      {item.year}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Gallery Lightbox Modal */}
      <AnimatePresence>
        {selected && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="gallery-modal-title"
            className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/80 p-4"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white p-4 sm:p-5 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-3 pb-3">
                <div>
                  <h3
                    id="gallery-modal-title"
                    className="text-base sm:text-lg font-bold text-slate-950"
                  >
                    {selected.caption}
                  </h3>
                  <p className="text-xs text-slate-600">{selected.year}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Tutup foto galeri"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-300 text-slate-800 hover:bg-slate-100"
                >
                  <CloseIcon />
                </button>
              </div>
              <div className="overflow-hidden rounded-xl bg-slate-100">
                <img
                  src={selected.image}
                  alt={selected.caption}
                  width={900}
                  height={675}
                  className="max-h-[70vh] w-full object-contain"
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
