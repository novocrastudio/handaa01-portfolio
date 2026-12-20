"use client";

import React, { useState } from "react";
import { usePortfolio } from "@/components/PortfolioProvider";
import {
  AwardItem,
  CertificateItem,
  EducationItem,
  ExperienceItem,
  GalleryItem,
  PortfolioData,
  ProjectItem,
  SocialLink,
  SocialPlatform,
} from "@/types/portfolio";
import {
  loadAdminCredentials,
  resizeImageToDataUrl,
  saveAdminCredentials,
} from "@/lib/storage";

type EditorTab =
  | "general"
  | "about"
  | "resume"
  | "portfolio"
  | "gallery"
  | "contact"
  | "inbox"
  | "security";

const EDITOR_TABS: { id: EditorTab; label: string }[] = [
  { id: "general", label: "Umum & Hero" },
  { id: "about", label: "About & X-Ray" },
  { id: "resume", label: "Pendidikan & Pengalaman" },
  { id: "portfolio", label: "Projects / Certs / Awards" },
  { id: "gallery", label: "Galeri 3D" },
  { id: "contact", label: "Kontak & Sosial" },
  { id: "inbox", label: "Pesan & Komentar" },
  { id: "security", label: "Akun & Backup" },
];

function ImageField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (next: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setErr("");
    try {
      const url = await resizeImageToDataUrl(file, 960, 0.84);
      onChange(url);
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Gagal memuat gambar.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-xs font-semibold text-slate-200">
        {label}
      </label>
      <div className="flex flex-col sm:flex-row gap-2.5">
        <input
          id={id}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/... atau https://..."
          className="flex-1 min-h-[44px] rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white placeholder:text-slate-400"
        />
        <label
          htmlFor={`${id}-file`}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 px-4 text-xs font-semibold text-white hover:bg-slate-700"
        >
          <span>{busy ? "Memproses..." : "Upload File"}</span>
          <input
            id={`${id}-file`}
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="sr-only"
          />
        </label>
      </div>
      {err && <p className="text-xs font-semibold text-red-300">{err}</p>}
      {value && (
        <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-2">
          <img
            src={value}
            alt={`Pratinjau ${label}`}
            width={64}
            height={48}
            className="h-12 w-16 rounded-lg object-cover bg-slate-900"
          />
          <span className="truncate text-xs text-slate-400">
            {value.startsWith("data:") ? "Gambar diunggah (tersimpan lokal)" : value}
          </span>
        </div>
      )}
    </div>
  );
}

export function CmsEditorPanel() {
  const {
    data,
    comments,
    messages,
    updateData,
    resetData,
    removeComment,
    markMessageRead,
    removeMessage,
  } = usePortfolio();

  const [tab, setTab] = useState<EditorTab>("general");
  const [draft, setDraft] = useState<PortfolioData>(data);
  const [statusMsg, setStatusMsg] = useState("");
  const [portfolioSubTab, setPortfolioSubTab] = useState<
    "projects" | "certificates" | "awards"
  >("projects");

  // Sync draft when reset occurs externally
  const commitDraft = (next: PortfolioData, label = "Perubahan berhasil disimpan ke tampilan web.") => {
    setDraft(next);
    updateData(next);
    setStatusMsg(label);
    window.setTimeout(() => setStatusMsg(""), 3500);
  };

  // Credentials state
  const [newUsername, setNewUsername] = useState(() => loadAdminCredentials().username);
  const [newPassword, setNewPassword] = useState("");
  const [credStatus, setCredStatus] = useState("");
  const [importError, setImportError] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);

  const unreadCount = messages.filter((m) => !m.read).length;

  const handleSaveCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim() || newPassword.trim().length < 6) {
      setCredStatus("Username wajib diisi dan password minimal 6 karakter.");
      return;
    }
    saveAdminCredentials({
      username: newUsername.trim(),
      password: newPassword.trim(),
    });
    setNewPassword("");
    setCredStatus("Username dan password admin berhasil diperbarui.");
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "portfolio-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError("");
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as PortfolioData;
      if (!parsed.site || !parsed.hero || !parsed.about) {
        throw new Error("Struktur file backup JSON tidak valid.");
      }
      commitDraft(parsed, "Backup JSON berhasil diimpor dan diterapkan.");
    } catch (err) {
      setImportError(
        err instanceof Error ? err.message : "Gagal membaca file JSON."
      );
    }
  };

  // Helper updaters for list entities
  const updateEdu = (idx: number, patch: Partial<EducationItem>) => {
    const list = draft.education.map((item, i) =>
      i === idx ? { ...item, ...patch } : item
    );
    setDraft({ ...draft, education: list });
  };

  const updateExp = (idx: number, patch: Partial<ExperienceItem>) => {
    const list = draft.experience.map((item, i) =>
      i === idx ? { ...item, ...patch } : item
    );
    setDraft({ ...draft, experience: list });
  };

  const updateProject = (idx: number, patch: Partial<ProjectItem>) => {
    const list = draft.projects.map((item, i) =>
      i === idx ? { ...item, ...patch } : item
    );
    setDraft({ ...draft, projects: list });
  };

  const updateCert = (idx: number, patch: Partial<CertificateItem>) => {
    const list = draft.certificates.map((item, i) =>
      i === idx ? { ...item, ...patch } : item
    );
    setDraft({ ...draft, certificates: list });
  };

  const updateAward = (idx: number, patch: Partial<AwardItem>) => {
    const list = draft.awards.map((item, i) =>
      i === idx ? { ...item, ...patch } : item
    );
    setDraft({ ...draft, awards: list });
  };

  const updateGallery = (idx: number, patch: Partial<GalleryItem>) => {
    const list = draft.gallery.map((item, i) =>
      i === idx ? { ...item, ...patch } : item
    );
    setDraft({ ...draft, gallery: list });
  };

  const updateSocial = (idx: number, patch: Partial<SocialLink>) => {
    const socials = draft.contact.socials.map((item, i) =>
      i === idx ? { ...item, ...patch } : item
    );
    setDraft({ ...draft, contact: { ...draft.contact, socials } });
  };

  return (
    <div className="space-y-6">
      {/* Top Save Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-[#0D1322] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            Editor Tampilan & Konten Portofolio
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-300">
            Ubah teks, foto, proyek, sertifikat, galeri, hingga link sosial media lalu simpan untuk memperbarui halaman utama secara langsung.
          </p>
        </div>
        <button
          type="button"
          onClick={() => commitDraft(draft)}
          className="inline-flex min-h-[46px] shrink-0 items-center justify-center rounded-xl bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
        >
          Simpan Semua Perubahan
        </button>
      </div>

      {statusMsg && (
        <div
          role="status"
          className="rounded-xl border border-emerald-500/50 bg-emerald-950/70 px-4 py-3 text-sm font-semibold text-emerald-200"
        >
          {statusMsg}
        </div>
      )}

      {/* Horizontal Sub-Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Bagian editor konten"
        className="flex flex-wrap gap-2 rounded-2xl border border-slate-800 bg-[#0D1322] p-2"
      >
        {EDITOR_TABS.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                active
                  ? "bg-[#2563EB] text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <span>{item.label}</span>
              {item.id === "inbox" && unreadCount > 0 && (
                <span className="rounded-full bg-red-500 px-2 py-0.5 text-[11px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: GENERAL & HERO */}
      {tab === "general" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4 rounded-2xl border border-slate-800 bg-[#0D1322] p-6">
            <h3 className="font-display text-lg font-bold text-white">
              Pengaturan Umum & Navbar
            </h3>

            <div>
              <label htmlFor="site-title" className="block text-xs font-semibold text-slate-200 mb-1.5">
                Judul Tab Browser
              </label>
              <input
                id="site-title"
                type="text"
                value={draft.site.browserTitle}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    site: { ...draft.site, browserTitle: e.target.value },
                  })
                }
                className="w-full min-h-[44px] rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="site-zoom" className="block text-xs font-semibold text-slate-200 mb-1.5">
                Kata Transisi Zoom (Dark ke Light)
              </label>
              <input
                id="site-zoom"
                type="text"
                value={draft.site.zoomTransitionWord}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    site: { ...draft.site, zoomTransitionWord: e.target.value },
                  })
                }
                className="w-full min-h-[44px] rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="site-footer" className="block text-xs font-semibold text-slate-200 mb-1.5">
                Teks Hak Cipta Footer
              </label>
              <input
                id="site-footer"
                type="text"
                value={draft.site.footerText}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    site: { ...draft.site, footerText: e.target.value },
                  })
                }
                className="w-full min-h-[44px] rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white"
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3">
              <div>
                <span className="block text-sm font-semibold text-white">
                  Maskot Navbar Mengambang
                </span>
                <span className="text-xs text-slate-400">
                  Karakter putih kecil di atas tab aktif
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={draft.site.showMascot}
                onClick={() =>
                  setDraft({
                    ...draft,
                    site: { ...draft.site, showMascot: !draft.site.showMascot },
                  })
                }
                className={`min-h-[40px] rounded-xl px-4 text-xs font-bold ${
                  draft.site.showMascot
                    ? "bg-[#2563EB] text-white"
                    : "bg-slate-800 text-slate-300"
                }`}
              >
                {draft.site.showMascot ? "Aktif" : "Nonaktif"}
              </button>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-800 bg-[#0D1322] p-6">
            <h3 className="font-display text-lg font-bold text-white">
              Hero Parallax 3-Layer
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="hero-top" className="block text-xs font-semibold text-slate-200 mb-1.5">
                  Teks Hero Baris 1
                </label>
                <input
                  id="hero-top"
                  type="text"
                  value={draft.hero.headlineTop}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      hero: { ...draft.hero, headlineTop: e.target.value },
                    })
                  }
                  className="w-full min-h-[44px] rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label htmlFor="hero-bottom" className="block text-xs font-semibold text-slate-200 mb-1.5">
                  Teks Hero Baris 2
                </label>
                <input
                  id="hero-bottom"
                  type="text"
                  value={draft.hero.headlineBottom}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      hero: { ...draft.hero, headlineBottom: e.target.value },
                    })
                  }
                  className="w-full min-h-[44px] rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white"
                />
              </div>
            </div>

            <ImageField
              id="hero-mountain"
              label="Gambar Latar Gunung (Layer Belakang)"
              value={draft.hero.mountainImage}
              onChange={(val) =>
                setDraft({
                  ...draft,
                  hero: { ...draft.hero, mountainImage: val },
                })
              }
            />

            <ImageField
              id="hero-person"
              label="Foto Cutout Subjek PNG Transparan (Layer Depan Teks)"
              value={draft.hero.personImage}
              onChange={(val) =>
                setDraft({
                  ...draft,
                  hero: { ...draft.hero, personImage: val },
                })
              }
            />

            <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3">
              <div>
                <span className="block text-sm font-semibold text-white">
                  Bingkai Dedaunan Hutan Foreground
                </span>
                <span className="text-xs text-slate-400">
                  Layer pohon kiri dan kanan yang terbuka saat scroll
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={draft.hero.showFoliage}
                onClick={() =>
                  setDraft({
                    ...draft,
                    hero: {
                      ...draft.hero,
                      showFoliage: !draft.hero.showFoliage,
                    },
                  })
                }
                className={`min-h-[40px] rounded-xl px-4 text-xs font-bold ${
                  draft.hero.showFoliage
                    ? "bg-[#2563EB] text-white"
                    : "bg-slate-800 text-slate-300"
                }`}
              >
                {draft.hero.showFoliage ? "Aktif" : "Nonaktif"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ABOUT ME & X-RAY PORTRAIT */}
      {tab === "about" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4 rounded-2xl border border-slate-800 bg-[#0D1322] p-6">
            <h3 className="font-display text-lg font-bold text-white">
              Profil & Bio About Me
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="about-title" className="block text-xs font-semibold text-slate-200 mb-1.5">
                  Judul Section
                </label>
                <input
                  id="about-title"
                  type="text"
                  value={draft.about.sectionTitle}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      about: { ...draft.about, sectionTitle: e.target.value },
                    })
                  }
                  className="w-full min-h-[44px] rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label htmlFor="about-greeting" className="block text-xs font-semibold text-slate-200 mb-1.5">
                  Sapaan Biru
                </label>
                <input
                  id="about-greeting"
                  type="text"
                  value={draft.about.greeting}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      about: { ...draft.about, greeting: e.target.value },
                    })
                  }
                  className="w-full min-h-[44px] rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label htmlFor="about-name" className="block text-xs font-semibold text-slate-200 mb-1.5">
                Nama Tampil (gunakan Enter untuk baris baru)
              </label>
              <textarea
                id="about-name"
                rows={3}
                value={draft.about.fullName}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    about: { ...draft.about, fullName: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="about-bio" className="block text-xs font-semibold text-slate-200 mb-1.5">
                Deskripsi Bio
              </label>
              <textarea
                id="about-bio"
                rows={4}
                value={draft.about.bio}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    about: { ...draft.about, bio: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="about-cv-role" className="block text-xs font-semibold text-slate-200 mb-1.5">
                  Peran di Modal CV
                </label>
                <input
                  id="about-cv-role"
                  type="text"
                  value={draft.about.cvRole}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      about: { ...draft.about, cvRole: e.target.value },
                    })
                  }
                  className="w-full min-h-[44px] rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label htmlFor="about-cv-url" className="block text-xs font-semibold text-slate-200 mb-1.5">
                  Link PDF CV Eksternal (opsional)
                </label>
                <input
                  id="about-cv-url"
                  type="url"
                  value={draft.about.cvUrl}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      about: { ...draft.about, cvUrl: e.target.value },
                    })
                  }
                  placeholder="https://drive.google.com/..."
                  className="w-full min-h-[44px] rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label htmlFor="about-skills" className="block text-xs font-semibold text-slate-200 mb-1.5">
                Daftar Keahlian CV (pisahkan dengan koma)
              </label>
              <input
                id="about-skills"
                type="text"
                value={draft.about.cvSkills.join(", ")}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    about: {
                      ...draft.about,
                      cvSkills: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    },
                  })
                }
                className="w-full min-h-[44px] rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-800 bg-[#0D1322] p-6">
            <h3 className="font-display text-lg font-bold text-white">
              Foto Potret & Efek X-Ray Alter-Ego
            </h3>

            <ImageField
              id="about-base-portrait"
              label="Foto Potret Utama (PNG Transparan disarankan)"
              value={draft.about.basePortrait}
              onChange={(val) =>
                setDraft({
                  ...draft,
                  about: { ...draft.about, basePortrait: val },
                })
              }
            />

            <ImageField
              id="about-reveal-portrait"
              label="Foto Alter-Ego / X-Ray Reveal (ukuran & pose sejajar)"
              value={draft.about.revealPortrait}
              onChange={(val) =>
                setDraft({
                  ...draft,
                  about: { ...draft.about, revealPortrait: val },
                })
              }
            />

            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-200 mb-1.5">
                <label htmlFor="spotlight-rad">Radius Lingkaran Spotlight</label>
                <span>{draft.about.spotlightRadius} px</span>
              </div>
              <input
                id="spotlight-rad"
                type="range"
                min={65}
                max={200}
                value={draft.about.spotlightRadius}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    about: {
                      ...draft.about,
                      spotlightRadius: Number(e.target.value),
                    },
                  })
                }
                className="w-full accent-[#2563EB]"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: EDUCATION & EXPERIENCE */}
      {tab === "resume" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Education Manager */}
          <div className="space-y-4 rounded-2xl border border-slate-800 bg-[#0D1322] p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-white">
                Education ({draft.education.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    education: [
                      ...draft.education,
                      {
                        id: `edu-${Date.now()}`,
                        institution: "Nama Institusi Baru",
                        period: "2025 - Present",
                        degree: "Jurusan / Program Studi",
                        faculty: "Fakultas",
                        level: "Undergraduate",
                        badgeText: "NEW",
                        badgeColor: "#2563EB",
                      },
                    ],
                  })
                }
                className="inline-flex min-h-[40px] items-center rounded-xl bg-[#2563EB] px-3.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
              >
                + Tambah Education
              </button>
            </div>

            <div className="space-y-4">
              {draft.education.map((edu, idx) => (
                <div
                  key={edu.id}
                  className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-blue-400">
                      Item #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          education: draft.education.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-xs font-semibold text-red-300 hover:text-red-200 px-2 py-1"
                    >
                      Hapus
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      aria-label={`Institusi ${idx + 1}`}
                      value={edu.institution}
                      onChange={(e) => updateEdu(idx, { institution: e.target.value })}
                      placeholder="Nama Institusi"
                      className="min-h-[42px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                    />
                    <input
                      aria-label={`Periode ${idx + 1}`}
                      value={edu.period}
                      onChange={(e) => updateEdu(idx, { period: e.target.value })}
                      placeholder="2024 - Present"
                      className="min-h-[42px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                    />
                    <input
                      aria-label={`Jurusan ${idx + 1}`}
                      value={edu.degree}
                      onChange={(e) => updateEdu(idx, { degree: e.target.value })}
                      placeholder="Program Studi"
                      className="min-h-[42px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                    />
                    <input
                      aria-label={`Fakultas ${idx + 1}`}
                      value={edu.faculty}
                      onChange={(e) => updateEdu(idx, { faculty: e.target.value })}
                      placeholder="Fakultas / Sekolah"
                      className="min-h-[42px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Experience Manager */}
          <div className="space-y-4 rounded-2xl border border-slate-800 bg-[#0D1322] p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-white">
                Experience ({draft.experience.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    experience: [
                      {
                        id: `exp-${Date.now()}`,
                        organization: "Nama Organisasi / Perusahaan",
                        role: "Posisi / Peran",
                        period: "2026",
                        location: "Indonesia",
                        category: "Internship",
                        badgeText: "EX",
                        badgeColor: "#2563EB",
                      },
                      ...draft.experience,
                    ],
                  })
                }
                className="inline-flex min-h-[40px] items-center rounded-xl bg-[#2563EB] px-3.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
              >
                + Tambah Experience
              </button>
            </div>

            <div className="space-y-4 max-h-[600px] overflow-y-auto custom-scrollbar pr-1">
              {draft.experience.map((exp, idx) => (
                <div
                  key={exp.id}
                  className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-blue-400">
                      Item #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          experience: draft.experience.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-xs font-semibold text-red-300 hover:text-red-200 px-2 py-1"
                    >
                      Hapus
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      aria-label={`Organisasi ${idx + 1}`}
                      value={exp.organization}
                      onChange={(e) => updateExp(idx, { organization: e.target.value })}
                      placeholder="Organisasi"
                      className="min-h-[42px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                    />
                    <input
                      aria-label={`Periode pengalaman ${idx + 1}`}
                      value={exp.period}
                      onChange={(e) => updateExp(idx, { period: e.target.value })}
                      placeholder="Tahun"
                      className="min-h-[42px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                    />
                    <input
                      aria-label={`Peran ${idx + 1}`}
                      value={exp.role}
                      onChange={(e) => updateExp(idx, { role: e.target.value })}
                      placeholder="Posisi / Role"
                      className="min-h-[42px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                    />
                    <input
                      aria-label={`Kategori ${idx + 1}`}
                      value={exp.category}
                      onChange={(e) => updateExp(idx, { category: e.target.value })}
                      placeholder="Internship / Committee"
                      className="min-h-[42px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: PORTFOLIO ITEMS (PROJECTS, CERTIFICATES, AWARDS) */}
      {tab === "portfolio" && (
        <div className="space-y-5 rounded-2xl border border-slate-800 bg-[#0D1322] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1">
              {(
                [
                  { id: "projects", label: `Projects (${draft.projects.length})` },
                  {
                    id: "certificates",
                    label: `Certificates (${draft.certificates.length})`,
                  },
                  { id: "awards", label: `Awards (${draft.awards.length})` },
                ] as const
              ).map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setPortfolioSubTab(sub.id)}
                  className={`min-h-[40px] rounded-lg px-4 text-xs font-semibold ${
                    portfolioSubTab === sub.id
                      ? "bg-[#2563EB] text-white"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>

            {portfolioSubTab === "projects" && (
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    projects: [
                      {
                        id: `proj-${Date.now()}`,
                        title: "Proyek Baru",
                        shortDesc: "Deskripsi singkat proyek baru.",
                        fullDesc: "Penjelasan lengkap mengenai tujuan dan fitur proyek.",
                        image: "/images/project-1.jpg",
                        tags: ["Next.js", "Tailwind CSS"],
                        demoUrl: "#portfolio",
                        repoUrl: "https://github.com",
                        year: "2026",
                        role: "Frontend Developer",
                      },
                      ...draft.projects,
                    ],
                  })
                }
                className="inline-flex min-h-[42px] items-center rounded-xl bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
              >
                + Tambah Project
              </button>
            )}

            {portfolioSubTab === "certificates" && (
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    certificates: [
                      {
                        id: `cert-${Date.now()}`,
                        title: "Sertifikat Baru",
                        issuer: "Nama Lembaga",
                        date: "2026",
                        credentialId: "CERT-2026",
                        image: "/images/cert-1.svg",
                        verifyUrl: "#portfolio",
                      },
                      ...draft.certificates,
                    ],
                  })
                }
                className="inline-flex min-h-[42px] items-center rounded-xl bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
              >
                + Tambah Certificate
              </button>
            )}

            {portfolioSubTab === "awards" && (
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    awards: [
                      {
                        id: `award-${Date.now()}`,
                        title: "Penghargaan Baru",
                        organizer: "Penyelenggara",
                        rank: "Finalist",
                        date: "2026",
                        image: "/images/award-1.svg",
                        description: "Ringkasan pencapaian penghargaan.",
                      },
                      ...draft.awards,
                    ],
                  })
                }
                className="inline-flex min-h-[42px] items-center rounded-xl bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
              >
                + Tambah Award
              </button>
            )}
          </div>

          {portfolioSubTab === "projects" && (
            <div className="space-y-4">
              {draft.projects.map((proj, idx) => (
                <div
                  key={proj.id}
                  className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white">
                      {proj.title}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          projects: draft.projects.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-xs font-semibold text-red-300 hover:text-red-200 px-2 py-1"
                    >
                      Hapus
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                      aria-label={`Judul proyek ${idx + 1}`}
                      value={proj.title}
                      onChange={(e) => updateProject(idx, { title: e.target.value })}
                      placeholder="Judul Proyek"
                      className="min-h-[42px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                    />
                    <input
                      aria-label={`Peran proyek ${idx + 1}`}
                      value={proj.role}
                      onChange={(e) => updateProject(idx, { role: e.target.value })}
                      placeholder="Peran"
                      className="min-h-[42px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                    />
                    <input
                      aria-label={`Tahun proyek ${idx + 1}`}
                      value={proj.year}
                      onChange={(e) => updateProject(idx, { year: e.target.value })}
                      placeholder="Tahun"
                      className="min-h-[42px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                    />
                  </div>
                  <textarea
                    aria-label={`Deskripsi singkat proyek ${idx + 1}`}
                    rows={2}
                    value={proj.shortDesc}
                    onChange={(e) => updateProject(idx, { shortDesc: e.target.value })}
                    placeholder="Deskripsi singkat kartu"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      aria-label={`Link demo proyek ${idx + 1}`}
                      value={proj.demoUrl}
                      onChange={(e) => updateProject(idx, { demoUrl: e.target.value })}
                      placeholder="URL Live Demo"
                      className="min-h-[42px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                    />
                    <input
                      aria-label={`Tags proyek ${idx + 1}`}
                      value={proj.tags.join(", ")}
                      onChange={(e) =>
                        updateProject(idx, {
                          tags: e.target.value
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      placeholder="Tech tags (pisahkan koma)"
                      className="min-h-[42px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                    />
                  </div>
                  <ImageField
                    id={`proj-img-${proj.id}`}
                    label="Gambar Pratinjau Proyek"
                    value={proj.image}
                    onChange={(val) => updateProject(idx, { image: val })}
                  />
                </div>
              ))}
            </div>
          )}

          {portfolioSubTab === "certificates" && (
            <div className="space-y-4">
              {draft.certificates.map((cert, idx) => (
                <div
                  key={cert.id}
                  className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white">
                      {cert.title}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          certificates: draft.certificates.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-xs font-semibold text-red-300 hover:text-red-200 px-2 py-1"
                    >
                      Hapus
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                      aria-label={`Judul sertifikat ${idx + 1}`}
                      value={cert.title}
                      onChange={(e) => updateCert(idx, { title: e.target.value })}
                      placeholder="Judul Sertifikat"
                      className="min-h-[42px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                    />
                    <input
                      aria-label={`Penerbit sertifikat ${idx + 1}`}
                      value={cert.issuer}
                      onChange={(e) => updateCert(idx, { issuer: e.target.value })}
                      placeholder="Lembaga Penerbit"
                      className="min-h-[42px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                    />
                    <input
                      aria-label={`Tanggal sertifikat ${idx + 1}`}
                      value={cert.date}
                      onChange={(e) => updateCert(idx, { date: e.target.value })}
                      placeholder="Bulan & Tahun"
                      className="min-h-[42px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                    />
                  </div>
                  <ImageField
                    id={`cert-img-${cert.id}`}
                    label="Gambar Sertifikat"
                    value={cert.image}
                    onChange={(val) => updateCert(idx, { image: val })}
                  />
                </div>
              ))}
            </div>
          )}

          {portfolioSubTab === "awards" && (
            <div className="space-y-4">
              {draft.awards.map((award, idx) => (
                <div
                  key={award.id}
                  className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white">
                      {award.title}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          awards: draft.awards.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-xs font-semibold text-red-300 hover:text-red-200 px-2 py-1"
                    >
                      Hapus
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                      aria-label={`Judul penghargaan ${idx + 1}`}
                      value={award.title}
                      onChange={(e) => updateAward(idx, { title: e.target.value })}
                      placeholder="Judul Penghargaan"
                      className="min-h-[42px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                    />
                    <input
                      aria-label={`Peringkat penghargaan ${idx + 1}`}
                      value={award.rank}
                      onChange={(e) => updateAward(idx, { rank: e.target.value })}
                      placeholder="Peringkat / Medali"
                      className="min-h-[42px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                    />
                    <input
                      aria-label={`Penyelenggara ${idx + 1}`}
                      value={award.organizer}
                      onChange={(e) => updateAward(idx, { organizer: e.target.value })}
                      placeholder="Penyelenggara"
                      className="min-h-[42px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                    />
                  </div>
                  <ImageField
                    id={`award-img-${award.id}`}
                    label="Gambar Piagam / Penghargaan"
                    value={award.image}
                    onChange={(val) => updateAward(idx, { image: val })}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: GALLERY 3D COLLAGE */}
      {tab === "gallery" && (
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-[#0D1322] p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-white">
              Galeri Foto 3D Collage ({draft.gallery.length})
            </h3>
            <button
              type="button"
              onClick={() =>
                setDraft({
                  ...draft,
                  gallery: [
                    ...draft.gallery,
                    {
                      id: `gal-${Date.now()}`,
                      image: "/images/gallery-1.jpg",
                      caption: "Momen Baru",
                      year: "2026",
                    },
                  ],
                })
              }
              className="inline-flex min-h-[42px] items-center rounded-xl bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
            >
              + Tambah Foto
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {draft.gallery.map((item, idx) => (
              <div
                key={item.id}
                className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-400">
                    Foto #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        gallery: draft.gallery.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-xs font-semibold text-red-300 hover:text-red-200"
                  >
                    Hapus
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    aria-label={`Keterangan foto ${idx + 1}`}
                    value={item.caption}
                    onChange={(e) => updateGallery(idx, { caption: e.target.value })}
                    placeholder="Caption"
                    className="col-span-2 min-h-[42px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                  />
                  <input
                    aria-label={`Tahun foto ${idx + 1}`}
                    value={item.year}
                    onChange={(e) => updateGallery(idx, { year: e.target.value })}
                    placeholder="Tahun"
                    className="min-h-[42px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                  />
                </div>
                <ImageField
                  id={`gal-img-${item.id}`}
                  label="Gambar Galeri"
                  value={item.image}
                  onChange={(val) => updateGallery(idx, { image: val })}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: CONTACT & SOCIALS */}
      {tab === "contact" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4 rounded-2xl border border-slate-800 bg-[#0D1322] p-6">
            <h3 className="font-display text-lg font-bold text-white">
              Bagian Hubungi & Find Me
            </h3>
            <div>
              <label htmlFor="cnt-heading" className="block text-xs font-semibold text-slate-200 mb-1.5">
                Judul Form Kontak
              </label>
              <input
                id="cnt-heading"
                value={draft.contact.heading}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    contact: { ...draft.contact, heading: e.target.value },
                  })
                }
                className="w-full min-h-[44px] rounded-xl border border-slate-700 bg-slate-900 px-3.5 text-sm text-white"
              />
            </div>
            <div>
              <label htmlFor="cnt-sub" className="block text-xs font-semibold text-slate-200 mb-1.5">
                Subjudul Kontak
              </label>
              <input
                id="cnt-sub"
                value={draft.contact.subtitle}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    contact: { ...draft.contact, subtitle: e.target.value },
                  })
                }
                className="w-full min-h-[44px] rounded-xl border border-slate-700 bg-slate-900 px-3.5 text-sm text-white"
              />
            </div>
            <ImageField
              id="findme-photo"
              label="Foto Profil pada Kartu Find Me"
              value={draft.contact.findMePhoto}
              onChange={(val) =>
                setDraft({
                  ...draft,
                  contact: { ...draft.contact, findMePhoto: val },
                })
              }
            />
            <div>
              <label htmlFor="findme-cap" className="block text-xs font-semibold text-slate-200 mb-1.5">
                Caption Foto Find Me
              </label>
              <input
                id="findme-cap"
                value={draft.contact.findMeCaption}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    contact: { ...draft.contact, findMeCaption: e.target.value },
                  })
                }
                className="w-full min-h-[44px] rounded-xl border border-slate-700 bg-slate-900 px-3.5 text-sm text-white"
              />
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-800 bg-[#0D1322] p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">
                Tautan Sosial Media ({draft.contact.socials.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    contact: {
                      ...draft.contact,
                      socials: [
                        ...draft.contact.socials,
                        {
                          id: `soc-${Date.now()}`,
                          platform: "website",
                          label: "Website",
                          handle: "domain.dev",
                          url: "https://example.com",
                        },
                      ],
                    },
                  })
                }
                className="inline-flex min-h-[40px] items-center rounded-xl bg-[#2563EB] px-3.5 text-xs font-semibold text-white"
              >
                + Tambah Sosial
              </button>
            </div>

            <div className="space-y-3">
              {draft.contact.socials.map((soc, idx) => (
                <div
                  key={soc.id}
                  className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                >
                  <div className="flex items-center justify-between">
                    <select
                      aria-label={`Platform sosial ${idx + 1}`}
                      value={soc.platform}
                      onChange={(e) =>
                        updateSocial(idx, {
                          platform: e.target.value as SocialPlatform,
                        })
                      }
                      className="min-h-[38px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-xs font-semibold text-white"
                    >
                      <option value="linkedin">LinkedIn</option>
                      <option value="instagram">Instagram</option>
                      <option value="github">GitHub</option>
                      <option value="tiktok">TikTok</option>
                      <option value="x">X / Twitter</option>
                      <option value="website">Website</option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          contact: {
                            ...draft.contact,
                            socials: draft.contact.socials.filter(
                              (_, i) => i !== idx
                            ),
                          },
                        })
                      }
                      className="text-xs font-semibold text-red-300"
                    >
                      Hapus
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      aria-label={`Label sosial ${idx + 1}`}
                      value={soc.label}
                      onChange={(e) => updateSocial(idx, { label: e.target.value })}
                      placeholder="Label"
                      className="min-h-[40px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                    />
                    <input
                      aria-label={`Handle sosial ${idx + 1}`}
                      value={soc.handle}
                      onChange={(e) => updateSocial(idx, { handle: e.target.value })}
                      placeholder="@username"
                      className="min-h-[40px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                    />
                  </div>
                  <input
                    aria-label={`URL sosial ${idx + 1}`}
                    value={soc.url}
                    onChange={(e) => updateSocial(idx, { url: e.target.value })}
                    placeholder="https://..."
                    className="w-full min-h-[40px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: INBOX MESSAGES & COMMENT MODERATION */}
      {tab === "inbox" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Contact Messages */}
          <div className="rounded-2xl border border-slate-800 bg-[#0D1322] p-6">
            <h3 className="font-display text-lg font-bold text-white">
              Pesan Masuk ({messages.length})
            </h3>
            {messages.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-slate-700 p-8 text-center text-sm text-slate-400">
                Belum ada pesan masuk dari formulir Hubungi.
              </div>
            ) : (
              <ul className="mt-4 space-y-3">
                {messages.map((m) => (
                  <li
                    key={m.id}
                    className={`rounded-xl border p-4 ${
                      m.read
                        ? "border-slate-800 bg-slate-900/50"
                        : "border-blue-500/50 bg-blue-950/25"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-white">{m.name}</p>
                        <p className="text-xs text-blue-300">{m.email}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => markMessageRead(m.id)}
                          className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                        >
                          {m.read ? "Tandai Baru" : "Tandai Dibaca"}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeMessage(m.id)}
                          className="rounded-lg border border-red-800/70 bg-red-950/60 px-2.5 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-900"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                    <p className="mt-2.5 text-sm text-slate-200">{m.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Guestbook Moderation */}
          <div className="rounded-2xl border border-slate-800 bg-[#0D1322] p-6">
            <h3 className="font-display text-lg font-bold text-white">
              Moderasi Komentar Pengunjung ({comments.length})
            </h3>
            {comments.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-slate-700 p-8 text-center text-sm text-slate-400">
                Tidak ada komentar saat ini.
              </div>
            ) : (
              <ul className="mt-4 space-y-3 max-h-[480px] overflow-y-auto custom-scrollbar pr-1">
                {comments.map((c) => (
                  <li
                    key={c.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white">
                        {c.name}{" "}
                        {c.isSample && (
                          <span className="ml-1 rounded bg-slate-700 px-1.5 py-0.5 text-[10px] text-slate-200">
                            Contoh
                          </span>
                        )}
                      </p>
                      <p className="mt-1 text-sm text-slate-300 break-words">
                        {c.message}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeComment(c.id)}
                      className="shrink-0 rounded-lg border border-red-800/70 bg-red-950/60 px-3 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-900"
                    >
                      Hapus
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* TAB 8: SECURITY & BACKUP */}
      {tab === "security" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={handleSaveCredentials}
            className="space-y-4 rounded-2xl border border-slate-800 bg-[#0D1322] p-6"
          >
            <h3 className="font-display text-lg font-bold text-white">
              Ubah Username & Password Admin
            </h3>
            <div>
              <label htmlFor="sec-user" className="block text-xs font-semibold text-slate-200 mb-1.5">
                Username Baru
              </label>
              <input
                id="sec-user"
                type="text"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-700 bg-slate-900 px-3.5 text-sm text-white"
              />
            </div>
            <div>
              <label htmlFor="sec-pass" className="block text-xs font-semibold text-slate-200 mb-1.5">
                Password Baru (minimal 6 karakter)
              </label>
              <input
                id="sec-pass"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Masukkan password baru"
                className="w-full min-h-[44px] rounded-xl border border-slate-700 bg-slate-900 px-3.5 text-sm text-white"
              />
            </div>
            {credStatus && (
              <p role="status" className="text-xs font-semibold text-blue-300">
                {credStatus}
              </p>
            )}
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-[#2563EB] px-5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
            >
              Simpan Kredensial Baru
            </button>
          </form>

          <div className="space-y-4 rounded-2xl border border-slate-800 bg-[#0D1322] p-6">
            <h3 className="font-display text-lg font-bold text-white">
              Backup & Reset Konten
            </h3>
            <p className="text-xs sm:text-sm text-slate-300">
              Ekspor seluruh isi portofolio ke file JSON untuk cadangan, impor kembali kapan saja, atau kembalikan semua tampilan ke bawaan awal.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-700 bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Ekspor Backup JSON
              </button>
              <label
                htmlFor="import-json-file"
                className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-700 bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <span>Impor Backup JSON</span>
                <input
                  id="import-json-file"
                  type="file"
                  accept="application/json"
                  onChange={handleImportJson}
                  className="sr-only"
                />
              </label>
            </div>
            {importError && (
              <p role="alert" className="text-xs font-semibold text-red-300">
                {importError}
              </p>
            )}

            <div className="border-t border-slate-800 pt-4">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-red-800 bg-red-950/50 px-4 text-xs font-semibold text-red-200 hover:bg-red-900/60"
                >
                  Reset Seluruh Tampilan ke Default
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs text-red-200">
                    Yakin kembalikan semua konten ke bawaan awal?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      resetData();
                      setConfirmReset(false);
                      window.location.reload();
                    }}
                    className="inline-flex min-h-[40px] items-center rounded-xl bg-red-600 px-4 text-xs font-semibold text-white hover:bg-red-700"
                  >
                    Ya, Reset Sekarang
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="inline-flex min-h-[40px] items-center rounded-xl border border-slate-700 bg-slate-900 px-4 text-xs font-semibold text-slate-200"
                  >
                    Batal
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
