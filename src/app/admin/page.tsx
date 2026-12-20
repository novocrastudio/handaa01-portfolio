"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnalyticsPanel } from "@/components/admin/AnalyticsPanel";
import { CmsEditorPanel } from "@/components/admin/CmsEditorPanel";
import { LockIcon } from "@/components/Icons";
import {
  isAdminAuthenticated,
  setAdminAuthenticated,
  verifyAdminLogin,
} from "@/lib/storage";

type AdminSection = "analytics" | "cms";

export default function AdminPage() {
  const [checkedAuth, setCheckedAuth] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [activeView, setActiveView] = useState<AdminSection>("analytics");

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState("");

  useEffect(() => {
    setAuthenticated(isAdminAuthenticated());
    setCheckedAuth(true);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    if (!username.trim() || !password) {
      setLoginError("Masukkan username dan password.");
      return;
    }
    if (verifyAdminLogin(username, password)) {
      setAdminAuthenticated(true);
      setAuthenticated(true);
      setUsername("");
      setPassword("");
    } else {
      setLoginError("Username atau password tidak cocok.");
    }
  };

  const handleLogout = () => {
    setAdminAuthenticated(false);
    setAuthenticated(false);
  };

  if (!checkedAuth) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#060A14] p-6 text-slate-200">
        <p className="text-sm font-medium">Memeriksa sesi admin...</p>
      </main>
    );
  }

  if (!authenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#060A14] p-5 text-slate-100">
        <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#0D1322] p-6 sm:p-8 shadow-2xl">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#2563EB]/20 border border-[#3B82F6]/40 text-[#60A5FA]">
              <LockIcon className="w-5 h-5" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-extrabold text-white">
                Login Panel Admin
              </h1>
              <p className="text-xs text-slate-300">
                Area khusus pengelola portofolio & analitik pengunjung.
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4" noValidate>
            <div>
              <label
                htmlFor="admin-user"
                className="block text-xs font-semibold text-slate-200 mb-1.5"
              >
                Username
              </label>
              <input
                id="admin-user"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username"
                className="w-full min-h-[44px] rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-[#3B82F6]"
              />
            </div>

            <div>
              <label
                htmlFor="admin-pass"
                className="block text-xs font-semibold text-slate-200 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-pass"
                  type={showPass ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full min-h-[44px] rounded-xl border border-slate-700 bg-slate-900 pl-3.5 pr-20 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-[#3B82F6]"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white"
                >
                  {showPass ? "Sembunyi" : "Lihat"}
                </button>
              </div>
            </div>

            {loginError && (
              <p
                role="alert"
                className="rounded-lg border border-red-500/50 bg-red-950/70 px-3.5 py-2.5 text-xs font-semibold text-red-200"
              >
                Gagal masuk: {loginError}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex w-full min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
            >
              <LockIcon className="w-4 h-4" />
              <span>Masuk</span>
            </button>
          </form>

          <div className="mt-6 border-t border-slate-800 pt-4 text-center">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center text-xs font-semibold text-slate-300 hover:text-white"
            >
              &lt;- Kembali ke Halaman Portofolio
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#060A14] text-slate-100">
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-[#060A14]/95">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB] text-white font-display font-extrabold">
              H
            </span>
            <div>
              <h1 className="font-display text-base sm:text-lg font-bold text-white leading-tight">
                Panel Kontrol Portofolio
              </h1>
              <p className="text-xs text-slate-400">
                Analitik Pengunjung & Editor Tampilan
              </p>
            </div>
          </div>

          <nav
            aria-label="Navigasi Panel Admin"
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              onClick={() => setActiveView("analytics")}
              aria-current={activeView === "analytics" ? "page" : undefined}
              className={`min-h-[44px] rounded-xl px-4 text-xs sm:text-sm font-semibold transition-colors ${
                activeView === "analytics"
                  ? "bg-[#2563EB] text-white"
                  : "border border-slate-800 bg-slate-900 text-slate-200 hover:bg-slate-800"
              }`}
            >
              Dashboard Pengunjung
            </button>
            <button
              type="button"
              onClick={() => setActiveView("cms")}
              aria-current={activeView === "cms" ? "page" : undefined}
              className={`min-h-[44px] rounded-xl px-4 text-xs sm:text-sm font-semibold transition-colors ${
                activeView === "cms"
                  ? "bg-[#2563EB] text-white"
                  : "border border-slate-800 bg-slate-900 text-slate-200 hover:bg-slate-800"
              }`}
            >
              Ubah Tampilan Web
            </button>
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-700 bg-slate-900 px-4 text-xs sm:text-sm font-semibold text-slate-100 hover:bg-slate-800"
            >
              Lihat Web
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[44px] rounded-xl border border-red-900/70 bg-red-950/40 px-4 text-xs sm:text-sm font-semibold text-red-200 hover:bg-red-900/60"
            >
              Keluar
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8">
        {activeView === "analytics" ? <AnalyticsPanel /> : <CmsEditorPanel />}
      </main>
    </div>
  );
}
