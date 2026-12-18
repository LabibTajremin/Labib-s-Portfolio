export interface Profile {
  name: string;
  title: string;
  /** Hero heading: one plain sentence. */
  headline: string;
  /** Hero sub-line under the heading. */
  intro: string;
  /** Short first-person paragraphs for the About section. */
  about: string[];
  location: string;
  email: string;
  phone: string;
  availability: string;
  /** Profile photo (path under /public or https URL). Empty = monogram. */
  photo: string;
  /** Resume PDF (path under /public or https URL). Empty = /resume.pdf. */
  resume?: string;
}

export type SocialId =
  | "linkedin"
  | "github"
  | "facebook"
  | "x"
  | "instagram"
  | "youtube"
  | "whatsapp"
  | "upwork"
  | "fiverr"
  | "threads"
  | "website";

export interface SocialLink {
  id: SocialId;
  name: string;
  url: string;
  handle: string;
  /** Off = hidden on the site even if the URL is set. */
  enabled: boolean;
  /** Profile picture shown next to the link (uploaded in the admin panel). */
  avatar: string;
}

/** Skills: category → groups → items. Names only, no versions or levels. */
export interface SkillGroup {
  name: string;
  items: string[];
}

export interface SkillCategory {
  id: string;
  title: string;
  /** Short line under the title, e.g. "Languages and frameworks". */
  note: string;
  groups: SkillGroup[];
}

/** A client quote, shown on that project only, and only once approved. */
export interface Testimonial {
  quote: string;
  author: string;
  role: string;
  company: string;
  url: string;
  /** Stars out of 5. */
  rating: number;
  /** Off = hidden on the site (e.g. until the client has OK'd the wording). */
  approved: boolean;
  /** Client's logo, shown beside their name instead of the initial. */
  logo?: string;
}

/** Who the work was for. Drives labels such as "Built at a company". */
export type ProjectContext = "own" | "client" | "company";

export interface ArchitectureDiagram {
  clients: { name: string; note: string }[];
  core: { name: string; note: string };
  data: { name: string; note: string }[];
}

export interface CaseStudy {
  problem?: string;
  /** Short heading for "What I built", then bullets. */
  builtTitle?: string;
  built?: string[];
  architecture?: ArchitectureDiagram;
  decisions?: string[];
  statusTitle?: string;
  status?: string;
}

export interface Screenshot {
  /** Path under /public (e.g. /projects/pao/admin-dashboard.png) or https URL. */
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Frame hint: wide screens vs. phone screens. */
  device: "browser" | "phone";
  /** "video" = short muted clip (mp4/webm). The slide advances when it ends. */
  kind?: "image" | "video";
  /** Still frame shown before a video plays. */
  poster?: string;
}

export interface Project {
  /** URL slug: /work/<id>. Screenshots go in /public/projects/<id>/. */
  id: string;
  title: string;
  /** One-line outcome shown on Home. */
  summary: string;
  /** Kind of product, shown as a small label (e.g. "Marketplace"). */
  kind: string;
  year: string;
  role: string;
  stack: string[];
  /** Shown on Home (pick 3–4 in the admin panel). Every project is listed on /work. */
  featured: boolean;
  context: ProjectContext;
  /** Address shown in the illustrative preview's browser bar. */
  previewUrl?: string;
  repoUrl?: string;
  liveUrl?: string;
  /** Live sites running this project (e.g. each client's site). Shown in "Show more" and on the case study. */
  liveLinks?: { label: string; url: string }[];
  /** Real screenshots. When empty, an illustrative preview is shown instead. */
  screenshots?: Screenshot[];
  /** Note shown under real screenshots (e.g. "sample data"). */
  screenshotNote?: string;
  caseStudy?: CaseStudy;
  /** Client quotes, shown on this project only. */
  testimonials?: Testimonial[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  /** One line for the timeline. */
  summary: string;
  stack: string[];
  /** Company logo, shown small beside the name on hover. */
  logo?: string;
}

export interface EducationItem {
  degree: string;
  school: string;
  period: string;
  grade: string;
  /** School logo, shown faintly behind the row on hover. */
  logo?: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  /** e.g. "From $1,500". Leave undefined to show "Price on request". */
  startingPrice?: string;
}

export interface ProcessStep {
  title: string;
  description: string;
}

/** Timing for the auto-advancing parts of the home page, in seconds. */
export interface SiteSettings {
  skillsInterval?: number;
  testimonialsInterval?: number;
  socialsInterval?: number;
}

export interface SiteContent {
  profile: Profile;
  settings?: SiteSettings;
  socials: SocialLink[];
  skills: SkillCategory[];
  services: Service[];
  process: ProcessStep[];
  experience: ExperienceItem[];
  education: EducationItem[];
}
