export interface SiteSettings {
  browserTitle: string;
  brandName: string;
  footerText: string;
  accentColor: string;
  showMascot: boolean;
  zoomTransitionWord: string;
}

export interface HeroSettings {
  headlineTop: string;
  headlineBottom: string;
  mountainImage: string;
  personImage: string;
  foliageImage: string;
  showFoliage: boolean;
}

export interface AboutSettings {
  sectionTitle: string;
  greeting: string;
  fullName: string;
  bio: string;
  cvButtonText: string;
  cvUrl: string;
  cvRole: string;
  cvLocation: string;
  cvEmail: string;
  cvSkills: string[];
  projectsButtonText: string;
  basePortrait: string;
  revealPortrait: string;
  spotlightRadius: number;
}

export interface EducationItem {
  id: string;
  institution: string;
  period: string;
  degree: string;
  faculty: string;
  level: string;
  badgeText: string;
  badgeColor: string;
}

export interface ExperienceItem {
  id: string;
  organization: string;
  role: string;
  period: string;
  location: string;
  category: string;
  badgeText: string;
  badgeColor: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  image: string;
  tags: string[];
  demoUrl: string;
  repoUrl: string;
  year: string;
  role: string;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialId: string;
  image: string;
  verifyUrl: string;
}

export interface AwardItem {
  id: string;
  title: string;
  organizer: string;
  rank: string;
  date: string;
  image: string;
  description: string;
}

export interface GalleryItem {
  id: string;
  image: string;
  caption: string;
  year: string;
}

export type SocialPlatform =
  | "linkedin"
  | "instagram"
  | "github"
  | "tiktok"
  | "x"
  | "website";

export interface SocialLink {
  id: string;
  platform: SocialPlatform;
  label: string;
  handle: string;
  url: string;
}

export interface ContactSettings {
  heading: string;
  subtitle: string;
  email: string;
  findMeHeading: string;
  findMePhoto: string;
  findMeCaption: string;
  socials: SocialLink[];
}

export interface PortfolioData {
  site: SiteSettings;
  hero: HeroSettings;
  about: AboutSettings;
  education: EducationItem[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  certificates: CertificateItem[];
  awards: AwardItem[];
  gallery: GalleryItem[];
  contact: ContactSettings;
}

export interface GuestbookComment {
  id: string;
  name: string;
  message: string;
  avatar?: string;
  createdAt: string;
  isSample?: boolean;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface AdminCredentials {
  username: string;
  password: string;
}

export type DeviceType = "Desktop" | "Mobile" | "Tablet";

export interface VisitorSession {
  id: string;
  startedAt: string;
  lastActiveAt: string;
  durationSec: number;
  device: DeviceType;
  browser: string;
  source: string;
  sectionsViewed: string[];
  interactions: number;
}

export interface DailyMetric {
  date: string;
  visitors: number;
  pageViews: number;
  interactions: number;
}

export interface ActivityLogItem {
  id: string;
  timestamp: string;
  type: "pageview" | "section" | "click" | "comment" | "message";
  detail: string;
  device: DeviceType;
  browser: string;
  source: string;
}

export interface ItemClickMetric {
  id: string;
  label: string;
  category: "project" | "certificate" | "award" | "social" | "cta";
  count: number;
}

export interface AnalyticsStore {
  totalPageViews: number;
  sessions: VisitorSession[];
  daily: Record<string, DailyMetric>;
  sectionHits: Record<string, number>;
  itemClicks: Record<string, ItemClickMetric>;
  recentActivity: ActivityLogItem[];
}
