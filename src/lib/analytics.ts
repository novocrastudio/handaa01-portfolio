import {
  ActivityLogItem,
  AnalyticsStore,
  DeviceType,
  ItemClickMetric,
  VisitorSession,
} from "@/types/portfolio";

const ANALYTICS_KEY = "porto_analytics_v1";
const SESSION_KEY = "porto_active_session_id";
const ANALYTICS_EVENT = "porto-analytics-updated";

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function detectDevice(): DeviceType {
  if (typeof window === "undefined") return "Desktop";
  const w = window.innerWidth;
  if (w < 640) return "Mobile";
  if (w < 1024) return "Tablet";
  return "Desktop";
}

export function detectBrowser(): string {
  if (typeof navigator === "undefined") return "Unknown";
  const ua = navigator.userAgent;
  if (ua.includes("Edg")) return "Edge";
  if (ua.includes("Firefox")) return "Firefox";
  if (ua.includes("Chrome") && !ua.includes("Edg")) return "Chrome";
  if (ua.includes("Safari") && !ua.includes("Chrome")) return "Safari";
  return "Browser";
}

export function detectSource(): string {
  if (typeof document === "undefined") return "Direct";
  const ref = document.referrer;
  if (!ref) return "Direct";
  try {
    const host = new URL(ref).hostname.toLowerCase();
    if (host.includes("instagram")) return "Instagram";
    if (host.includes("linkedin")) return "LinkedIn";
    if (host.includes("github")) return "GitHub";
    if (host.includes("tiktok")) return "TikTok";
    if (host.includes("google")) return "Google Search";
    if (host === window.location.hostname) return "Direct";
    return host;
  } catch {
    return "Direct";
  }
}

export function createEmptyAnalytics(): AnalyticsStore {
  return {
    totalPageViews: 0,
    sessions: [],
    daily: {},
    sectionHits: {
      home: 0,
      about: 0,
      experience: 0,
      folders: 0,
      portfolio: 0,
      gallery: 0,
      contact: 0,
    },
    itemClicks: {},
    recentActivity: [],
  };
}

export function loadAnalytics(): AnalyticsStore {
  if (typeof window === "undefined") return createEmptyAnalytics();
  try {
    const raw = window.localStorage.getItem(ANALYTICS_KEY);
    if (!raw) return createEmptyAnalytics();
    const parsed = JSON.parse(raw) as Partial<AnalyticsStore>;
    return {
      ...createEmptyAnalytics(),
      ...parsed,
      sectionHits: {
        ...createEmptyAnalytics().sectionHits,
        ...(parsed.sectionHits ?? {}),
      },
      daily: parsed.daily ?? {},
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      itemClicks: parsed.itemClicks ?? {},
      recentActivity: Array.isArray(parsed.recentActivity)
        ? parsed.recentActivity
        : [],
    };
  } catch {
    return createEmptyAnalytics();
  }
}

function saveAnalytics(store: AnalyticsStore) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ANALYTICS_KEY, JSON.stringify(store));
    window.dispatchEvent(new CustomEvent(ANALYTICS_EVENT));
  } catch {
    // Ignore storage quota issues safely
  }
}

export function clearAnalytics() {
  saveAnalytics(createEmptyAnalytics());
  if (typeof window !== "undefined") {
    window.sessionStorage.removeItem(SESSION_KEY);
  }
}

function getOrCreateSession(store: AnalyticsStore): {
  session: VisitorSession;
  isNew: boolean;
} {
  let sid =
    typeof window !== "undefined"
      ? window.sessionStorage.getItem(SESSION_KEY)
      : null;

  if (sid) {
    const existing = store.sessions.find((s) => s.id === sid);
    if (existing) {
      return { session: existing, isNew: false };
    }
  }

  sid = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  if (typeof window !== "undefined") {
    window.sessionStorage.setItem(SESSION_KEY, sid);
  }

  const nowIso = new Date().toISOString();
  const created: VisitorSession = {
    id: sid,
    startedAt: nowIso,
    lastActiveAt: nowIso,
    durationSec: 1,
    device: detectDevice(),
    browser: detectBrowser(),
    source: detectSource(),
    sectionsViewed: ["home"],
    interactions: 0,
  };
  store.sessions = [created, ...store.sessions].slice(0, 200);
  return { session: created, isNew: true };
}

function pushActivity(
  store: AnalyticsStore,
  type: ActivityLogItem["type"],
  detail: string
) {
  const item: ActivityLogItem = {
    id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    type,
    detail,
    device: detectDevice(),
    browser: detectBrowser(),
    source: detectSource(),
  };
  store.recentActivity = [item, ...store.recentActivity].slice(0, 80);
}

export function trackPageView() {
  if (typeof window === "undefined") return;
  const store = loadAnalytics();
  const { session, isNew } = getOrCreateSession(store);
  const today = getTodayKey();

  store.totalPageViews += 1;

  if (!store.daily[today]) {
    store.daily[today] = {
      date: today,
      visitors: 0,
      pageViews: 0,
      interactions: 0,
    };
  }
  store.daily[today].pageViews += 1;
  if (isNew) {
    store.daily[today].visitors += 1;
  }

  session.lastActiveAt = new Date().toISOString();
  pushActivity(store, "pageview", "Membuka halaman utama portofolio");
  saveAnalytics(store);
}

export function updateSessionHeartbeat() {
  if (typeof window === "undefined") return;
  const store = loadAnalytics();
  const sid = window.sessionStorage.getItem(SESSION_KEY);
  if (!sid) return;
  const session = store.sessions.find((s) => s.id === sid);
  if (!session) return;
  const now = Date.now();
  const started = new Date(session.startedAt).getTime();
  session.durationSec = Math.max(1, Math.round((now - started) / 1000));
  session.lastActiveAt = new Date(now).toISOString();
  saveAnalytics(store);
}

export function trackSectionView(sectionId: string) {
  if (typeof window === "undefined") return;
  const store = loadAnalytics();
  const { session } = getOrCreateSession(store);

  if (!session.sectionsViewed.includes(sectionId)) {
    session.sectionsViewed.push(sectionId);
    store.sectionHits[sectionId] = (store.sectionHits[sectionId] ?? 0) + 1;
    pushActivity(store, "section", `Melihat bagian ${sectionId}`);
    saveAnalytics(store);
  }
}

export function trackInteraction(
  id: string,
  label: string,
  category: ItemClickMetric["category"]
) {
  if (typeof window === "undefined") return;
  const store = loadAnalytics();
  const { session } = getOrCreateSession(store);
  const today = getTodayKey();

  session.interactions += 1;
  session.lastActiveAt = new Date().toISOString();

  if (!store.daily[today]) {
    store.daily[today] = {
      date: today,
      visitors: 1,
      pageViews: 1,
      interactions: 0,
    };
  }
  store.daily[today].interactions += 1;

  if (!store.itemClicks[id]) {
    store.itemClicks[id] = { id, label, category, count: 0 };
  }
  store.itemClicks[id].count += 1;
  store.itemClicks[id].label = label;

  pushActivity(store, "click", `Klik ${label}`);
  saveAnalytics(store);
}

export function trackFormSubmission(
  type: "comment" | "message",
  authorName: string
) {
  if (typeof window === "undefined") return;
  const store = loadAnalytics();
  const { session } = getOrCreateSession(store);
  const today = getTodayKey();

  session.interactions += 1;
  if (!store.daily[today]) {
    store.daily[today] = {
      date: today,
      visitors: 1,
      pageViews: 1,
      interactions: 0,
    };
  }
  store.daily[today].interactions += 1;

  pushActivity(
    store,
    type,
    type === "comment"
      ? `Komentar baru dari ${authorName}`
      : `Pesan kontak baru dari ${authorName}`
  );
  saveAnalytics(store);
}

/**
 * Generates clearly-labeled preview telemetry when the admin toggles
 * "Mode Simulasi (Demo)" to inspect multi-day chart layouts before real traffic arrives.
 */
export function buildDemoAnalyticsOverlay(real: AnalyticsStore): AnalyticsStore {
  const days = 30;
  const daily: Record<string, { date: string; visitors: number; pageViews: number; interactions: number }> = {};
  const baseDate = new Date();
  const pattern = [18, 24, 19, 31, 27, 42, 38, 29, 35, 48, 52, 44, 39, 61, 57, 49, 63, 71, 58, 54, 67, 74, 68, 82, 79, 64, 73, 88, 92, 85];

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const v = pattern[days - 1 - i] ?? 30;
    const realDay = real.daily[key];
    daily[key] = {
      date: key,
      visitors: v + (realDay?.visitors ?? 0),
      pageViews: Math.round(v * 1.45) + (realDay?.pageViews ?? 0),
      interactions: Math.round(v * 0.65) + (realDay?.interactions ?? 0),
    };
  }

  const demoSessions: VisitorSession[] = [
    ...real.sessions,
    {
      id: "demo_1",
      startedAt: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
      lastActiveAt: new Date(Date.now() - 1000 * 60 * 11).toISOString(),
      durationSec: 184,
      device: "Desktop",
      browser: "Chrome",
      source: "LinkedIn",
      sectionsViewed: ["home", "about", "experience", "folders", "portfolio", "contact"],
      interactions: 6,
    },
    {
      id: "demo_2",
      startedAt: new Date(Date.now() - 1000 * 60 * 48).toISOString(),
      lastActiveAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      durationSec: 142,
      device: "Mobile",
      browser: "Safari",
      source: "Instagram",
      sectionsViewed: ["home", "about", "portfolio", "gallery"],
      interactions: 4,
    },
    {
      id: "demo_3",
      startedAt: new Date(Date.now() - 1000 * 60 * 125).toISOString(),
      lastActiveAt: new Date(Date.now() - 1000 * 60 * 121).toISOString(),
      durationSec: 215,
      device: "Desktop",
      browser: "Edge",
      source: "GitHub",
      sectionsViewed: ["home", "about", "experience", "portfolio"],
      interactions: 5,
    },
    {
      id: "demo_4",
      startedAt: new Date(Date.now() - 1000 * 60 * 210).toISOString(),
      lastActiveAt: new Date(Date.now() - 1000 * 60 * 208).toISOString(),
      durationSec: 96,
      device: "Mobile",
      browser: "Chrome",
      source: "TikTok",
      sectionsViewed: ["home", "about", "folders", "portfolio"],
      interactions: 3,
    },
    {
      id: "demo_5",
      startedAt: new Date(Date.now() - 1000 * 60 * 320).toISOString(),
      lastActiveAt: new Date(Date.now() - 1000 * 60 * 317).toISOString(),
      durationSec: 168,
      device: "Tablet",
      browser: "Safari",
      source: "Direct",
      sectionsViewed: ["home", "about", "portfolio", "contact"],
      interactions: 4,
    },
  ];

  const demoSectionHits: Record<string, number> = {
    home: 1520 + (real.sectionHits.home ?? 0),
    about: 1290 + (real.sectionHits.about ?? 0),
    experience: 980 + (real.sectionHits.experience ?? 0),
    folders: 910 + (real.sectionHits.folders ?? 0),
    portfolio: 1140 + (real.sectionHits.portfolio ?? 0),
    gallery: 760 + (real.sectionHits.gallery ?? 0),
    contact: 640 + (real.sectionHits.contact ?? 0),
  };

  const demoItemClicks: Record<string, ItemClickMetric> = {
    "proj-1": { id: "proj-1", label: "Hology Platform", category: "project", count: 148 + (real.itemClicks["proj-1"]?.count ?? 0) },
    "proj-2": { id: "proj-2", label: "RujukCepat Health", category: "project", count: 119 + (real.itemClicks["proj-2"]?.count ?? 0) },
    "proj-3": { id: "proj-3", label: "RisetIn Workspace", category: "project", count: 97 + (real.itemClicks["proj-3"]?.count ?? 0) },
    "cta-cv": { id: "cta-cv", label: "View CV", category: "cta", count: 204 + (real.itemClicks["cta-cv"]?.count ?? 0) },
    "proj-4": { id: "proj-4", label: "Luma Campus App", category: "project", count: 84 + (real.itemClicks["proj-4"]?.count ?? 0) },
    ...real.itemClicks,
  };

  const totalPageViews =
    Object.values(daily).reduce((sum, item) => sum + item.pageViews, 0);

  return {
    totalPageViews,
    sessions: demoSessions,
    daily,
    sectionHits: demoSectionHits,
    itemClicks: demoItemClicks,
    recentActivity: real.recentActivity,
  };
}

export { ANALYTICS_EVENT };
