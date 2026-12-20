import {
  AdminCredentials,
  ContactMessage,
  GuestbookComment,
  PortfolioData,
} from "@/types/portfolio";
import {
  DEFAULT_ADMIN_CREDENTIALS,
  DEFAULT_COMMENTS,
  DEFAULT_MESSAGES,
  DEFAULT_PORTFOLIO_DATA,
} from "@/data/defaultData";

const PORTFOLIO_KEY = "porto_cms_data_v1";
const COMMENTS_KEY = "porto_guestbook_comments_v1";
const MESSAGES_KEY = "porto_contact_messages_v1";
const CREDS_KEY = "porto_admin_credentials_v1";
const AUTH_KEY = "porto_admin_authenticated_v1";

export const CMS_UPDATED_EVENT = "porto-cms-updated";

function emitUpdate() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(CMS_UPDATED_EVENT));
  }
}

export function loadPortfolioData(): PortfolioData {
  if (typeof window === "undefined") return DEFAULT_PORTFOLIO_DATA;
  try {
    const raw = window.localStorage.getItem(PORTFOLIO_KEY);
    if (!raw) return DEFAULT_PORTFOLIO_DATA;
    const parsed = JSON.parse(raw) as Partial<PortfolioData>;
    return {
      site: { ...DEFAULT_PORTFOLIO_DATA.site, ...(parsed.site ?? {}) },
      hero: { ...DEFAULT_PORTFOLIO_DATA.hero, ...(parsed.hero ?? {}) },
      about: { ...DEFAULT_PORTFOLIO_DATA.about, ...(parsed.about ?? {}) },
      education: Array.isArray(parsed.education)
        ? parsed.education
        : DEFAULT_PORTFOLIO_DATA.education,
      experience: Array.isArray(parsed.experience)
        ? parsed.experience
        : DEFAULT_PORTFOLIO_DATA.experience,
      projects: Array.isArray(parsed.projects)
        ? parsed.projects
        : DEFAULT_PORTFOLIO_DATA.projects,
      certificates: Array.isArray(parsed.certificates)
        ? parsed.certificates
        : DEFAULT_PORTFOLIO_DATA.certificates,
      awards: Array.isArray(parsed.awards)
        ? parsed.awards
        : DEFAULT_PORTFOLIO_DATA.awards,
      gallery: Array.isArray(parsed.gallery)
        ? parsed.gallery
        : DEFAULT_PORTFOLIO_DATA.gallery,
      contact: {
        ...DEFAULT_PORTFOLIO_DATA.contact,
        ...(parsed.contact ?? {}),
        socials: Array.isArray(parsed.contact?.socials)
          ? parsed.contact.socials
          : DEFAULT_PORTFOLIO_DATA.contact.socials,
      },
    };
  } catch {
    return DEFAULT_PORTFOLIO_DATA;
  }
}

export function savePortfolioData(data: PortfolioData) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PORTFOLIO_KEY, JSON.stringify(data));
  emitUpdate();
}

export function resetPortfolioData(): PortfolioData {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(PORTFOLIO_KEY);
    emitUpdate();
  }
  return DEFAULT_PORTFOLIO_DATA;
}

export function loadComments(): GuestbookComment[] {
  if (typeof window === "undefined") return DEFAULT_COMMENTS;
  try {
    const raw = window.localStorage.getItem(COMMENTS_KEY);
    if (!raw) return DEFAULT_COMMENTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_COMMENTS;
  } catch {
    return DEFAULT_COMMENTS;
  }
}

export function saveComments(comments: GuestbookComment[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(COMMENTS_KEY, JSON.stringify(comments));
  emitUpdate();
}

export function addComment(
  comment: Omit<GuestbookComment, "id" | "createdAt">
): GuestbookComment[] {
  const existing = loadComments();
  const next: GuestbookComment = {
    ...comment,
    id: `cmt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  const updated = [next, ...existing];
  saveComments(updated);
  return updated;
}

export function deleteComment(id: string): GuestbookComment[] {
  const updated = loadComments().filter((item) => item.id !== id);
  saveComments(updated);
  return updated;
}

export function loadMessages(): ContactMessage[] {
  if (typeof window === "undefined") return DEFAULT_MESSAGES;
  try {
    const raw = window.localStorage.getItem(MESSAGES_KEY);
    if (!raw) return DEFAULT_MESSAGES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_MESSAGES;
  } catch {
    return DEFAULT_MESSAGES;
  }
}

export function saveMessages(messages: ContactMessage[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages));
  emitUpdate();
}

export function addMessage(
  msg: Omit<ContactMessage, "id" | "createdAt" | "read">
): ContactMessage[] {
  const existing = loadMessages();
  const next: ContactMessage = {
    ...msg,
    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
    read: false,
  };
  const updated = [next, ...existing];
  saveMessages(updated);
  return updated;
}

export function toggleMessageRead(id: string): ContactMessage[] {
  const updated = loadMessages().map((item) =>
    item.id === id ? { ...item, read: !item.read } : item
  );
  saveMessages(updated);
  return updated;
}

export function deleteMessage(id: string): ContactMessage[] {
  const updated = loadMessages().filter((item) => item.id !== id);
  saveMessages(updated);
  return updated;
}

export function loadAdminCredentials(): AdminCredentials {
  if (typeof window === "undefined") return DEFAULT_ADMIN_CREDENTIALS;
  try {
    const raw = window.localStorage.getItem(CREDS_KEY);
    if (!raw) return DEFAULT_ADMIN_CREDENTIALS;
    const parsed = JSON.parse(raw) as Partial<AdminCredentials>;
    if (!parsed.username || !parsed.password) return DEFAULT_ADMIN_CREDENTIALS;
    return {
      username: parsed.username,
      password: parsed.password,
    };
  } catch {
    return DEFAULT_ADMIN_CREDENTIALS;
  }
}

export function saveAdminCredentials(creds: AdminCredentials) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CREDS_KEY, JSON.stringify(creds));
}

export function verifyAdminLogin(username: string, password: string): boolean {
  const creds = loadAdminCredentials();
  return username.trim() === creds.username && password === creds.password;
}

export function isAdminAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  return window.sessionStorage.getItem(AUTH_KEY) === "true";
}

export function setAdminAuthenticated(authenticated: boolean) {
  if (typeof window === "undefined") return;
  if (authenticated) {
    window.sessionStorage.setItem(AUTH_KEY, "true");
  } else {
    window.sessionStorage.removeItem(AUTH_KEY);
  }
}

export function resizeImageToDataUrl(
  file: File,
  maxDimension = 960,
  quality = 0.82
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > 5 * 1024 * 1024) {
      reject(new Error("Ukuran file maksimal 5MB."));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("File bukan gambar yang valid."));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Gagal memproses gambar."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const isPng = file.type === "image/png" || file.type === "image/webp";
        resolve(
          canvas.toDataURL(isPng ? "image/png" : "image/jpeg", quality)
        );
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
