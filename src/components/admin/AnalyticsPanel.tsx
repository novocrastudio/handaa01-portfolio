"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnalyticsStore } from "@/types/portfolio";
import {
  ANALYTICS_EVENT,
  buildDemoAnalyticsOverlay,
  clearAnalytics,
  loadAnalytics,
} from "@/lib/analytics";

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds} dtk`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}d`;
}

function formatShortDate(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];
  const mIdx = Math.max(0, Math.min(11, Number(parts[1]) - 1));
  return `${Number(parts[2])} ${months[mIdx]}`;
}

function formatTimestamp(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

const SECTION_LABELS: Record<string, string> = {
  home: "Home (Hero)",
  about: "About Me",
  experience: "Education & Experience",
  folders: "3D Glass Folders",
  portfolio: "Portfolio Showcase",
  gallery: "3D Photo Collage",
  contact: "Contact & Komentar",
};

export function AnalyticsPanel() {
  const [realStore, setRealStore] = useState<AnalyticsStore | null>(null);
  const [demoMode, setDemoMode] = useState(false);
  const [rangeDays, setRangeDays] = useState<7 | 14 | 30>(14);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const refresh = () => {
    setRealStore(loadAnalytics());
  };

  useEffect(() => {
    refresh();
    window.addEventListener(ANALYTICS_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(ANALYTICS_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const activeData = useMemo(() => {
    if (!realStore) return null;
    return demoMode ? buildDemoAnalyticsOverlay(realStore) : realStore;
  }, [realStore, demoMode]);

  // Build continuous daily series for chosen range
  const dailySeries = useMemo(() => {
    if (!activeData) return [];
    const list: {
      date: string;
      label: string;
      visitors: number;
      pageViews: number;
      interactions: number;
    }[] = [];
    const today = new Date();
    for (let i = rangeDays - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
        2,
        "0"
      )}-${String(d.getDate()).padStart(2, "0")}`;
      const rec = activeData.daily[key];
      list.push({
        date: key,
        label: formatShortDate(key),
        visitors: rec?.visitors ?? 0,
        pageViews: rec?.pageViews ?? 0,
        interactions: rec?.interactions ?? 0,
      });
    }
    return list;
  }, [activeData, rangeDays]);

  const metrics = useMemo(() => {
    if (!activeData) {
      return {
        totalVisitors: 0,
        totalViews: 0,
        avgDuration: 0,
        totalInteractions: 0,
        devices: [] as { name: string; count: number; pct: number; color: string }[],
        sources: [] as { name: string; count: number; pct: number }[],
        sections: [] as { id: string; label: string; count: number; pct: number }[],
        topClicks: [] as { id: string; label: string; category: string; count: number }[],
      };
    }

    const totalVisitors = dailySeries.reduce((s, d) => s + d.visitors, 0);
    const totalViews = activeData.totalPageViews;
    const totalInteractions = dailySeries.reduce((s, d) => s + d.interactions, 0);

    const avgDuration =
      activeData.sessions.length > 0
        ? Math.round(
            activeData.sessions.reduce((s, item) => s + item.durationSec, 0) /
              activeData.sessions.length
          )
        : 0;

    // Device distribution
    const devCounts: Record<string, number> = {
      Desktop: 0,
      Mobile: 0,
      Tablet: 0,
    };
    activeData.sessions.forEach((s) => {
      devCounts[s.device] = (devCounts[s.device] ?? 0) + 1;
    });
    const totalSess = Math.max(1, activeData.sessions.length);
    const devices = [
      {
        name: "Desktop",
        count: devCounts.Desktop,
        pct: Math.round((devCounts.Desktop / totalSess) * 100),
        color: "#2563EB",
      },
      {
        name: "Mobile",
        count: devCounts.Mobile,
        pct: Math.round((devCounts.Mobile / totalSess) * 100),
        color: "#0EA5E9",
      },
      {
        name: "Tablet",
        count: devCounts.Tablet,
        pct: Math.round((devCounts.Tablet / totalSess) * 100),
        color: "#10B981",
      },
    ];

    // Traffic sources
    const srcCounts: Record<string, number> = {};
    activeData.sessions.forEach((s) => {
      srcCounts[s.source] = (srcCounts[s.source] ?? 0) + 1;
    });
    const sources = Object.entries(srcCounts)
      .map(([name, count]) => ({
        name,
        count,
        pct: Math.round((count / totalSess) * 100),
      }))
      .sort((a, b) => b.count - a.count);

    // Section funnel
    const secEntries = Object.entries(activeData.sectionHits).map(
      ([id, count]) => ({
        id,
        label: SECTION_LABELS[id] ?? id,
        count,
      })
    );
    const maxSec = Math.max(1, ...secEntries.map((x) => x.count));
    const sections = secEntries.map((x) => ({
      ...x,
      pct: Math.round((x.count / maxSec) * 100),
    }));

    // Top clicks
    const topClicks = Object.values(activeData.itemClicks)
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    return {
      totalVisitors,
      totalViews,
      avgDuration,
      totalInteractions,
      devices,
      sources,
      sections,
      topClicks,
    };
  }, [activeData, dailySeries]);

  if (!activeData) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-[#0D1322] p-10 text-center text-sm text-slate-300">
        Memuat data analitik pengunjung...
      </div>
    );
  }

  // SVG Chart Geometry
  const chartW = 760;
  const chartH = 250;
  const padL = 44;
  const padR = 20;
  const padT = 22;
  const padB = 34;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;
  const maxVal = Math.max(
    4,
    ...dailySeries.map((d) => Math.max(d.pageViews, d.visitors))
  );

  const getX = (idx: number) =>
    dailySeries.length <= 1
      ? padL + innerW / 2
      : padL + (idx / (dailySeries.length - 1)) * innerW;

  const getY = (val: number) => padT + innerH - (val / maxVal) * innerH;

  const viewsPath = dailySeries
    .map((d, i) => `${i === 0 ? "M" : "L"} ${getX(i).toFixed(1)} ${getY(d.pageViews).toFixed(1)}`)
    .join(" ");

  const viewsArea =
    dailySeries.length > 0
      ? `${viewsPath} L ${getX(dailySeries.length - 1).toFixed(1)} ${
          padT + innerH
        } L ${getX(0).toFixed(1)} ${padT + innerH} Z`
      : "";

  const visitorsPath = dailySeries
    .map((d, i) => `${i === 0 ? "M" : "L"} ${getX(i).toFixed(1)} ${getY(d.visitors).toFixed(1)}`)
    .join(" ");

  // Donut Ring SVG math
  const donutRadius = 56;
  const donutCirc = 2 * Math.PI * donutRadius;
  let runningOffset = 0;

  return (
    <div className="space-y-6">
      {/* Header Controls & Honest Data Source Indicator */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-[#0D1322] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            Dashboard Analitik Pengunjung
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-300">
            {demoMode
              ? "Menampilkan pratinjau simulasi 30 hari digabung dengan kunjungan aktual perangkat ini."
              : "Menampilkan data kunjungan aktual yang terekam secara lokal saat halaman portofolio dibuka."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            role="switch"
            aria-checked={demoMode}
            onClick={() => setDemoMode((prev) => !prev)}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
              demoMode
                ? "border-amber-500/70 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25"
                : "border-slate-700 bg-slate-900 text-slate-200 hover:border-blue-500"
            }`}
          >
            <span>{demoMode ? "Mode Simulasi Demo: Aktif" : "Pratinjau Simulasi 30 Hari"}</span>
          </button>

          <button
            type="button"
            onClick={refresh}
            className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
          >
            Muat Ulang
          </button>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex min-h-[44px] items-center rounded-xl border border-red-800/70 bg-red-950/40 px-4 py-2 text-xs font-semibold text-red-200 hover:bg-red-900/50"
            >
              Reset Log
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  clearAnalytics();
                  setConfirmClear(false);
                  refresh();
                }}
                className="inline-flex min-h-[44px] items-center rounded-xl bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700"
              >
                Ya, Hapus
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200"
              >
                Batal
              </button>
            </div>
          )}
        </div>
      </div>

      {demoMode && (
        <div
          role="status"
          className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm font-medium text-amber-200"
        >
          Catatan: Mode Simulasi Demo aktif untuk memperlihatkan visualisasi tren 30 hari. Matikan tombol di atas kapan saja untuk melihat statistik lokal murni.
        </div>
      )}

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-800 bg-[#0D1322] p-5">
          <p className="text-xs font-semibold text-slate-400">
            Pengunjung ({rangeDays} Hari)
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold text-white">
            {metrics.totalVisitors.toLocaleString("id-ID")}
          </p>
          <p className="mt-1 text-xs text-slate-300">
            Total sesi terekam: {activeData.sessions.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#0D1322] p-5">
          <p className="text-xs font-semibold text-slate-400">
            Total Tayangan Halaman
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold text-[#60A5FA]">
            {metrics.totalViews.toLocaleString("id-ID")}
          </p>
          <p className="mt-1 text-xs text-slate-300">
            Akumulasi seluruh kunjungan web
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#0D1322] p-5">
          <p className="text-xs font-semibold text-slate-400">
            Rata-rata Durasi Sesi
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold text-emerald-400">
            {formatDuration(metrics.avgDuration)}
          </p>
          <p className="mt-1 text-xs text-slate-300">
            Waktu aktif pengunjung di halaman
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#0D1322] p-5">
          <p className="text-xs font-semibold text-slate-400">
            Total Interaksi ({rangeDays} Hari)
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold text-amber-300">
            {metrics.totalInteractions.toLocaleString("id-ID")}
          </p>
          <p className="mt-1 text-xs text-slate-300">
            Klik proyek, CV, sosial, dan komentar
          </p>
        </div>
      </div>

      {/* Main Daily Trend Area/Line Chart */}
      <div className="rounded-2xl border border-slate-800 bg-[#0D1322] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="font-display text-lg font-bold text-white">
              Tren Kunjungan & Tayangan Harian
            </h3>
            <div className="mt-1.5 flex items-center gap-5 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#3B82F6]" />
                Tayangan Halaman
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
                Pengunjung Unik
              </span>
            </div>
          </div>

          <div
            role="group"
            aria-label="Pilih rentang hari grafik"
            className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1"
          >
            {([7, 14, 30] as const).map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setRangeDays(days)}
                className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                  rangeDays === days
                    ? "bg-[#2563EB] text-white"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {days}H
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Tooltip Summary Row */}
        <div className="mb-3 flex min-h-[28px] flex-wrap items-center gap-4 text-xs text-slate-300">
          {hoveredIdx !== null && dailySeries[hoveredIdx] ? (
            <>
              <span className="font-bold text-white">
                {dailySeries[hoveredIdx].label}:
              </span>
              <span className="text-blue-300">
                {dailySeries[hoveredIdx].pageViews} tayangan
              </span>
              <span className="text-emerald-300">
                {dailySeries[hoveredIdx].visitors} pengunjung
              </span>
              <span className="text-amber-300">
                {dailySeries[hoveredIdx].interactions} interaksi
              </span>
            </>
          ) : (
            <span>Arahkan kursor pada titik grafik untuk melihat detail per tanggal.</span>
          )}
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            className="min-w-[540px] w-full h-auto"
            role="img"
            aria-label={`Grafik kunjungan harian selama ${rangeDays} hari terakhir`}
          >
            <defs>
              <linearGradient id="viewsAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {/* Horizontal Grid Lines + Y Labels */}
            {[0, 0.25, 0.5, 0.75, 1].map((frac, idx) => {
              const y = padT + innerH * (1 - frac);
              const val = Math.round(maxVal * frac);
              return (
                <g key={idx}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={chartW - padR}
                    y2={y}
                    stroke="#1E293B"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={padL - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill="#94A3B8"
                  >
                    {val}
                  </text>
                </g>
              );
            })}

            {/* Area & Lines */}
            {viewsArea && <path d={viewsArea} fill="url(#viewsAreaGrad)" />}
            {viewsPath && (
              <path
                d={viewsPath}
                fill="none"
                stroke="#3B82F6"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            {visitorsPath && (
              <path
                d={visitorsPath}
                fill="none"
                stroke="#10B981"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Hover Guide & Interactive Columns */}
            {dailySeries.map((d, i) => {
              const cx = getX(i);
              const cyViews = getY(d.pageViews);
              const cyVis = getY(d.visitors);
              const isHov = hoveredIdx === i;
              const showLabel =
                rangeDays <= 7 ||
                i === 0 ||
                i === dailySeries.length - 1 ||
                i % Math.ceil(rangeDays / 6) === 0;
              return (
                <g
                  key={d.date}
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  {isHov && (
                    <line
                      x1={cx}
                      y1={padT}
                      x2={cx}
                      y2={padT + innerH}
                      stroke="#60A5FA"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={cyViews}
                    r={isHov ? 5.5 : 3.2}
                    fill="#3B82F6"
                    stroke="#0D1322"
                    strokeWidth="2"
                  />
                  <circle
                    cx={cx}
                    cy={cyVis}
                    r={isHov ? 5 : 2.8}
                    fill="#10B981"
                    stroke="#0D1322"
                    strokeWidth="2"
                  />
                  {showLabel && (
                    <text
                      x={cx}
                      y={chartH - 10}
                      textAnchor="middle"
                      fontSize="11"
                      fill="#94A3B8"
                    >
                      {d.label}
                    </text>
                  )}
                  {/* Generous invisible hit column */}
                  <rect
                    x={cx - innerW / Math.max(2, dailySeries.length * 2)}
                    y={padT}
                    width={innerW / Math.max(1, dailySeries.length)}
                    height={innerH}
                    fill="transparent"
                  />
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Middle Breakdown Grid: Devices Donut + Traffic Sources */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Device Breakdown Donut */}
        <div className="rounded-2xl border border-slate-800 bg-[#0D1322] p-5 sm:p-6">
          <h3 className="font-display text-lg font-bold text-white">
            Distribusi Perangkat
          </h3>
          <div className="mt-5 flex flex-col sm:flex-row items-center gap-6">
            <div className="relative h-40 w-40 shrink-0">
              <svg viewBox="0 0 150 150" className="h-full w-full -rotate-90">
                <circle
                  cx="75"
                  cy="75"
                  r={donutRadius}
                  fill="none"
                  stroke="#1E293B"
                  strokeWidth="18"
                />
                {activeData.sessions.length > 0 &&
                  metrics.devices.map((dev) => {
                    const segLen = (dev.pct / 100) * donutCirc;
                    const dashOffset = -runningOffset;
                    runningOffset += segLen;
                    if (segLen <= 0) return null;
                    return (
                      <circle
                        key={dev.name}
                        cx="75"
                        cy="75"
                        r={donutRadius}
                        fill="none"
                        stroke={dev.color}
                        strokeWidth="18"
                        strokeDasharray={`${segLen} ${donutCirc}`}
                        strokeDashoffset={dashOffset}
                      />
                    );
                  })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display text-2xl font-extrabold text-white">
                  {activeData.sessions.length}
                </span>
                <span className="text-[11px] text-slate-400">Sesi</span>
              </div>
            </div>

            <div className="w-full space-y-3">
              {metrics.devices.map((dev) => (
                <div
                  key={dev.name}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      style={{ backgroundColor: dev.color }}
                      className="h-3 w-3 rounded-full"
                    />
                    <span className="text-sm font-semibold text-white">
                      {dev.name}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold text-white">
                      {dev.pct}%
                    </span>
                    <span className="ml-2 text-xs text-slate-400">
                      ({dev.count})
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Traffic Sources */}
        <div className="rounded-2xl border border-slate-800 bg-[#0D1322] p-5 sm:p-6">
          <h3 className="font-display text-lg font-bold text-white">
            Sumber Kunjungan
          </h3>
          {metrics.sources.length === 0 ? (
            <p className="mt-6 text-sm text-slate-400">
              Belum ada sumber kunjungan terekam.
            </p>
          ) : (
            <div className="mt-5 space-y-4">
              {metrics.sources.map((src) => (
                <div key={src.name}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-semibold text-slate-100">
                      {src.name}
                    </span>
                    <span className="text-xs text-slate-300">
                      {src.count} sesi ({src.pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      style={{ width: `${Math.max(4, src.pct)}%` }}
                      className="h-full rounded-full bg-[#3B82F6]"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Section Engagement Funnel & Top Clicked Items */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-800 bg-[#0D1322] p-5 sm:p-6">
          <h3 className="font-display text-lg font-bold text-white">
            Keterbacaan Bagian Halaman
          </h3>
          <div className="mt-5 space-y-3.5">
            {metrics.sections.map((sec) => (
              <div key={sec.id}>
                <div className="flex items-center justify-between text-xs sm:text-sm mb-1">
                  <span className="font-medium text-slate-200">{sec.label}</span>
                  <span className="font-semibold text-white">
                    {sec.count.toLocaleString("id-ID")} tampilan
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    style={{ width: `${sec.count > 0 ? Math.max(5, sec.pct) : 0}%` }}
                    className="h-full rounded-full bg-emerald-500"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#0D1322] p-5 sm:p-6">
          <h3 className="font-display text-lg font-bold text-white">
            Konten Paling Banyak Diklik
          </h3>
          {metrics.topClicks.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-700 p-6 text-center text-sm text-slate-400">
              Belum ada interaksi klik terekam. Coba klik proyek, sertifikat, atau tombol CV di halaman utama.
            </div>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {metrics.topClicks.map((item, idx) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-xs font-bold text-slate-200">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {item.label}
                      </p>
                      <p className="text-[11px] uppercase tracking-wide text-slate-400">
                        {item.category}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-lg bg-blue-600/20 px-2.5 py-1 text-xs font-bold text-blue-300">
                    {item.count} klik
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Live Visitor Activity Table */}
      <div className="rounded-2xl border border-slate-800 bg-[#0D1322] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4 mb-4">
          <h3 className="font-display text-lg font-bold text-white">
            Aktivitas Pengunjung Terbaru
          </h3>
          <span className="text-xs text-slate-400">
            {activeData.recentActivity.length} catatan terbaru
          </span>
        </div>

        {activeData.recentActivity.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-700 p-8 text-center text-sm text-slate-400">
            Belum ada log aktivitas lokal. Kunjungi halaman utama portofolio untuk merekam sesi baru.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2.5 pr-4 font-semibold">Waktu</th>
                  <th className="py-2.5 pr-4 font-semibold">Aktivitas</th>
                  <th className="py-2.5 pr-4 font-semibold">Perangkat</th>
                  <th className="py-2.5 pr-4 font-semibold">Browser</th>
                  <th className="py-2.5 font-semibold">Sumber</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-200">
                {activeData.recentActivity.slice(0, 15).map((act) => (
                  <tr key={act.id} className="hover:bg-slate-900/50">
                    <td className="py-3 pr-4 whitespace-nowrap text-slate-400">
                      {formatTimestamp(act.timestamp)}
                    </td>
                    <td className="py-3 pr-4 font-medium text-white">
                      {act.detail}
                    </td>
                    <td className="py-3 pr-4">{act.device}</td>
                    <td className="py-3 pr-4">{act.browser}</td>
                    <td className="py-3">{act.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
