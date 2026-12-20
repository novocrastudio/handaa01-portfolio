"use client";

import React, { useRef, useState } from "react";
import { ContactSettings, GuestbookComment } from "@/types/portfolio";
import { TopographicBg } from "@/components/TopographicBg";
import {
  ChatIcon,
  ExternalIcon,
  LockIcon,
  MailIcon,
  SendIcon,
  SocialBrandIcon,
  UploadPhotoIcon,
  UserIcon,
} from "@/components/Icons";
import { resizeImageToDataUrl } from "@/lib/storage";
import { trackFormSubmission, trackInteraction } from "@/lib/analytics";

interface ContactGuestbookSectionProps {
  contact: ContactSettings;
  footerText: string;
  comments: GuestbookComment[];
  onSubmitComment: (entry: Omit<GuestbookComment, "id" | "createdAt">) => void;
  onSubmitMessage: (entry: {
    name: string;
    email: string;
    message: string;
  }) => void;
  onOpenAdminLock: () => void;
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function ContactGuestbookSection({
  contact,
  footerText,
  comments,
  onSubmitComment,
  onSubmitMessage,
  onOpenAdminLock,
}: ContactGuestbookSectionProps) {
  // Contact Form State
  const [msgName, setMsgName] = useState("");
  const [msgEmail, setMsgEmail] = useState("");
  const [msgBody, setMsgBody] = useState("");
  const [msgError, setMsgError] = useState("");
  const [msgSent, setMsgSent] = useState(false);

  // Guestbook Comment Form State
  const [cmtName, setCmtName] = useState("");
  const [cmtBody, setCmtBody] = useState("");
  const [cmtAvatar, setCmtAvatar] = useState<string>("");
  const [cmtAvatarName, setCmtAvatarName] = useState<string>("");
  const [cmtError, setCmtError] = useState("");
  const [cmtSuccess, setCmtSuccess] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleMessageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMsgError("");
    setMsgSent(false);

    if (!msgName.trim() || !msgEmail.trim() || !msgBody.trim()) {
      setMsgError("Lengkapi nama, email, dan pesan terlebih dahulu.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(msgEmail.trim())) {
      setMsgError("Format alamat email belum valid.");
      return;
    }

    onSubmitMessage({
      name: msgName.trim(),
      email: msgEmail.trim(),
      message: msgBody.trim(),
    });
    trackFormSubmission("message", msgName.trim());
    setMsgName("");
    setMsgEmail("");
    setMsgBody("");
    setMsgSent(true);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCmtError("");
    setUploadingPhoto(true);
    try {
      const dataUrl = await resizeImageToDataUrl(file, 220, 0.8);
      setCmtAvatar(dataUrl);
      setCmtAvatarName(file.name);
    } catch (err) {
      setCmtError(
        err instanceof Error ? err.message : "Gagal memproses foto profil."
      );
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCmtError("");
    setCmtSuccess(false);

    if (!cmtName.trim() || !cmtBody.trim()) {
      setCmtError("Isi nama dan komentar terlebih dahulu.");
      return;
    }

    onSubmitComment({
      name: cmtName.trim(),
      message: cmtBody.trim(),
      avatar: cmtAvatar || undefined,
      isSample: false,
    });
    trackFormSubmission("comment", cmtName.trim());
    setCmtName("");
    setCmtBody("");
    setCmtAvatar("");
    setCmtAvatarName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    setCmtSuccess(true);
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative bg-[#F8FAFC] pt-20 pb-10 sm:pt-24 text-slate-900"
    >
      <TopographicBg variant="light" />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: Hubungi Form + Find Me Card */}
          <div className="lg:col-span-4 space-y-6">
            {/* Hubungi Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
              <h2
                id="contact-heading"
                className="font-display text-2xl font-extrabold text-slate-950"
              >
                {contact.heading}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">{contact.subtitle}</p>

              <form onSubmit={handleMessageSubmit} className="mt-5 space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Nama Anda
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                      <UserIcon className="w-4 h-4" />
                    </span>
                    <input
                      id="contact-name"
                      type="text"
                      value={msgName}
                      onChange={(e) => setMsgName(e.target.value)}
                      placeholder="Nama lengkap"
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-[#2563EB] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Email Anda
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                      <MailIcon className="w-4 h-4" />
                    </span>
                    <input
                      id="contact-email"
                      type="email"
                      value={msgEmail}
                      onChange={(e) => setMsgEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-[#2563EB] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Pesan Anda
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={msgBody}
                    onChange={(e) => setMsgBody(e.target.value)}
                    placeholder="Tulis pesan atau detail diskusi di sini..."
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-[#2563EB] focus:bg-white resize-y"
                  />
                </div>

                {msgError && (
                  <p
                    role="alert"
                    className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800"
                  >
                    Perhatian: {msgError}
                  </p>
                )}

                {msgSent && (
                  <p
                    role="status"
                    className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900"
                  >
                    Pesan berhasil dikirim dan tersimpan di kotak masuk admin.
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex w-full min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] active:scale-[0.99]"
                >
                  <SendIcon className="w-4 h-4" />
                  <span>Kirim Pesan</span>
                </button>
              </form>
            </div>

            {/* Find Me Card with Social Links + Standing Lanyard Portrait */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
              <h3 className="font-display text-xl font-extrabold text-slate-950">
                {contact.findMeHeading}
              </h3>

              <ul className="mt-4 space-y-2.5">
                {contact.socials.map((soc) => (
                  <li key={soc.id}>
                    <a
                      href={soc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackInteraction(`soc-${soc.id}`, soc.label, "social")
                      }
                      className="group flex min-h-[54px] items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 transition-colors hover:border-blue-400 hover:bg-blue-50/50"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <SocialBrandIcon
                          platform={soc.platform}
                          className="h-9 w-9 shrink-0"
                        />
                        <div className="min-w-0">
                          <span className="block truncate text-sm font-bold text-slate-900">
                            {soc.label}
                          </span>
                          <span className="block truncate text-xs text-slate-600">
                            {soc.handle}
                          </span>
                        </div>
                      </div>
                      <ExternalIcon className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1D4ED8]" />
                    </a>
                  </li>
                ))}
              </ul>

              {contact.findMePhoto && (
                <div className="mt-5 overflow-hidden rounded-xl border border-slate-100 bg-white">
                  <img
                    src={contact.findMePhoto}
                    alt={contact.findMeCaption || "Foto profil pemilik portofolio"}
                    width={600}
                    height={800}
                    className="mx-auto max-h-[310px] w-full object-contain object-bottom transition-transform duration-300 hover:scale-[1.02]"
                  />
                  {contact.findMeCaption && (
                    <p className="border-t border-slate-100 bg-slate-50 px-3 py-2 text-center text-xs font-medium text-slate-700">
                      {contact.findMeCaption}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Tulis Komentar + Daftar Komentar */}
          <div className="lg:col-span-8 space-y-6">
            {/* Write Comment Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#1D4ED8]">
                  <ChatIcon className="w-5 h-5" />
                </span>
                <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950">
                  Tulis Komentar
                </h3>
              </div>

              <form onSubmit={handleCommentSubmit} className="mt-5 space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="comment-name"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Nama
                  </label>
                  <input
                    id="comment-name"
                    type="text"
                    value={cmtName}
                    onChange={(e) => setCmtName(e.target.value)}
                    placeholder="Masukkan nama kamu"
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-[#2563EB] focus:bg-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="comment-body"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Komentar
                  </label>
                  <textarea
                    id="comment-body"
                    rows={4}
                    value={cmtBody}
                    onChange={(e) => setCmtBody(e.target.value)}
                    placeholder="Tulis komentar kamu di sini..."
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-[#2563EB] focus:bg-white resize-y"
                  />
                </div>

                <div>
                  <label
                    htmlFor="comment-avatar"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Foto Profil (opsional)
                  </label>
                  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center">
                    <input
                      ref={fileInputRef}
                      id="comment-avatar"
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="sr-only"
                    />
                    {cmtAvatar ? (
                      <div className="flex items-center justify-center gap-3">
                        <img
                          src={cmtAvatar}
                          alt="Pratinjau foto profil"
                          width={44}
                          height={44}
                          className="h-11 w-11 rounded-full object-cover border border-slate-300"
                        />
                        <span className="max-w-[200px] truncate text-xs font-semibold text-slate-800">
                          {cmtAvatarName || "Foto siap diunggah"}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setCmtAvatar("");
                            setCmtAvatarName("");
                            if (fileInputRef.current) {
                              fileInputRef.current.value = "";
                            }
                          }}
                          className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          Hapus
                        </button>
                      </div>
                    ) : (
                      <label
                        htmlFor="comment-avatar"
                        className="inline-flex min-h-[44px] flex-col items-center justify-center gap-1"
                      >
                        <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800">
                          <UploadPhotoIcon className="w-4 h-4 text-[#1D4ED8]" />
                          <span>
                            {uploadingPhoto
                              ? "Memproses gambar..."
                              : "Choose Profile Photo"}
                          </span>
                        </span>
                        <span className="text-xs text-slate-600">
                          Max file size: 5MB
                        </span>
                      </label>
                    )}
                  </div>
                </div>

                {cmtError && (
                  <p
                    role="alert"
                    className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800"
                  >
                    Perhatian: {cmtError}
                  </p>
                )}

                {cmtSuccess && (
                  <p
                    role="status"
                    className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900"
                  >
                    Komentar berhasil ditambahkan ke daftar di bawah.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={uploadingPhoto}
                  className="inline-flex w-full min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
                >
                  <SendIcon className="w-4 h-4" />
                  <span>Kirim Komentar</span>
                </button>
              </form>
            </div>

            {/* Guestbook Comments Feed */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="text-[#1D4ED8]">
                    <ChatIcon className="w-5 h-5" />
                  </span>
                  <h3 className="font-display text-xl font-extrabold text-slate-950">
                    Komentar ({comments.length})
                  </h3>
                </div>
              </div>

              {comments.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-sm font-semibold text-slate-900">
                    Belum ada komentar pengunjung
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Jadilah yang pertama meninggalkan pesan melalui formulir di atas.
                  </p>
                </div>
              ) : (
                <ul className="mt-4 max-h-[440px] space-y-3 overflow-y-auto custom-scrollbar pr-1">
                  {comments.map((cmt) => (
                    <li
                      key={cmt.id}
                      className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          {cmt.avatar ? (
                            <img
                              src={cmt.avatar}
                              alt={`Avatar ${cmt.name}`}
                              width={40}
                              height={40}
                              className="h-10 w-10 shrink-0 rounded-full object-cover border border-slate-300"
                            />
                          ) : (
                            <span
                              aria-hidden="true"
                              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-800"
                            >
                              {getInitials(cmt.name)}
                            </span>
                          )}
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-slate-950">
                                {cmt.name}
                              </span>
                              {cmt.isSample && (
                                <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                                  Contoh
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-sm leading-relaxed text-slate-700 break-words">
                              {cmt.message}
                            </p>
                          </div>
                        </div>
                        <time
                          dateTime={cmt.createdAt}
                          className="shrink-0 text-xs text-slate-600"
                        >
                          {formatDate(cmt.createdAt)}
                        </time>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer with Discreet Hidden Padlock Admin CTA */}
      <footer className="relative z-10 mt-16 border-t border-slate-200/90 bg-[#F8FAFC]/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-6 sm:px-8">
          <div className="hidden sm:block w-11" aria-hidden="true" />
          <p className="text-center text-xs sm:text-sm font-medium text-slate-600">
            {footerText}
          </p>
          {/* Hidden/Discreet Padlock CTA requested by user */}
          <button
            type="button"
            onClick={onOpenAdminLock}
            aria-label="Masuk ke Panel Admin"
            title="Panel Admin"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-800 focus-visible:text-slate-900"
          >
            <LockIcon className="h-4 w-4" />
          </button>
        </div>
      </footer>
    </section>
  );
}
