"use client";

import React from "react";

interface TopographicBgProps {
  variant: "dark" | "light";
  className?: string;
}

/**
 * Topographic contour texture matching the portfolio's signature identity motif
 * across both dark and light themes.
 */
export function TopographicBg({ variant, className = "" }: TopographicBgProps) {
  const stroke = variant === "dark" ? "#1E293B" : "#CBD5E1";
  const opacity = variant === "dark" ? 0.42 : 0.55;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      <svg
        className="h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
        width="100%"
        height="100%"
      >
        <defs>
          <pattern
            id={`topo-${variant}`}
            width="640"
            height="640"
            patternUnits="userSpaceOnUse"
          >
            <g
              fill="none"
              stroke={stroke}
              strokeWidth="1.15"
              opacity={opacity}
            >
              <path d="M-40 120 C 70 40, 170 210, 290 140 C 410 70, 520 190, 680 110" />
              <path d="M-40 175 C 90 95, 195 255, 315 185 C 435 115, 540 235, 680 160" />
              <path d="M-30 245 C 110 175, 220 310, 355 245 C 475 185, 560 300, 675 230" />
              <path d="M-40 340 C 80 285, 180 420, 310 365 C 435 310, 520 415, 680 350" />
              <path d="M-40 435 C 95 380, 210 510, 345 450 C 465 395, 555 505, 680 440" />
              <path d="M-40 535 C 100 475, 215 605, 360 545 C 480 495, 570 595, 680 535" />
              <ellipse cx="145" cy="145" rx="88" ry="48" transform="rotate(-14 145 145)" />
              <ellipse cx="145" cy="145" rx="52" ry="26" transform="rotate(-14 145 145)" />
              <ellipse cx="505" cy="390" rx="108" ry="56" transform="rotate(18 505 390)" />
              <ellipse cx="505" cy="390" rx="64" ry="32" transform="rotate(18 505 390)" />
              <ellipse cx="240" cy="520" rx="92" ry="42" transform="rotate(-8 240 520)" />
              <ellipse cx="520" cy="90" rx="74" ry="34" transform="rotate(12 520 90)" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#topo-${variant})`} />
      </svg>
    </div>
  );
}
