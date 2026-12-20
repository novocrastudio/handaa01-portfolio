"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CloseIcon, LockIcon } from "@/components/Icons";
import {
  isAdminAuthenticated,
  setAdminAuthenticated,
  verifyAdminLogin,
} from "@/lib/storage";

interface AdminLockModalProps {
  open: boolean;
  onClose: () => void;
}

export function AdminLockModal({ open, onClose }: AdminLockModalProps) {
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const usernameRef = useRef<HTMLInputElement>(null);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    if (isAdminAuthenticated()) {
      onClose();
      router.push("/admin");
      return;
    }
    setError("");
    const timer = window.setTimeout(() => usernameRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!username.trim() || !password) {
      setError("Masukkan username dan password.");
      return;
    }
    if (verifyAdminLogin(username, password)) {
      setAdminAuthenticated(true);
      setUsername("");
      setPassword("");
      onClose();
      router.push("/admin");
    } else {
      setError("Username atau password salah. Silakan coba lagi.");
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-lock-title"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/80 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl border border-slate-700 bg-[#0D1322] p-6 sm:p-8 text-slate-100 shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup form login admin"
              className="absolute top-4 right-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 hover:text-white"
            >
              <CloseIcon />
            </button>

            <div className="flex items-center gap-3">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#2563EB]/20 border border-[#3B82F6]/40 text-[#60A5FA]">
                <LockIcon className="w-5 h-5" />
              </span>
              <div>
                <h2
                  id="admin-lock-title"
                  className="font-display text-xl font-bold text-white"
                >
                  Akses Panel Admin
                </h2>
                <p className="text-xs text-slate-300">
                  Masuk untuk mengubah tampilan web dan melihat analitik pengunjung.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="modal-admin-user"
                  className="block text-xs font-semibold text-slate-200 mb-1.5"
                >
                  Username
                </label>
                <input
                  ref={usernameRef}
                  id="modal-admin-user"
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
                  htmlFor="modal-admin-pass"
                  className="block text-xs font-semibold text-slate-200 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="modal-admin-pass"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password"
                    className="w-full min-h-[44px] rounded-xl border border-slate-700 bg-slate-900 pl-3.5 pr-20 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-[#3B82F6]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white"
                  >
                    {showPassword ? "Sembunyi" : "Lihat"}
                  </button>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-500/50 bg-red-950/70 px-3.5 py-2.5 text-xs font-semibold text-red-200"
                >
                  Gagal masuk: {error}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex w-full min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
              >
                <LockIcon className="w-4 h-4" />
                <span>Masuk ke Panel Admin</span>
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
