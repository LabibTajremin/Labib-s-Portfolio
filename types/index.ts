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

export interface StackArea {
  area: string;
  /** One short line, no proficiency levels. */
  line: string;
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
  /** Real screenshots. When empty, an illustrative preview is shown instead. */
  screenshots?: Screenshot[];
  /** Note shown under real screenshots (e.g. "sample data"). */
  screenshotNote?: string;
  caseStudy?: CaseStudy;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  /** One line for the timeline. */
  summary: string;
  stack: string[];
}

export interface EducationItem {
  degree: string;
  school: string;
  period: string;
  grade: string;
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

export interface SiteContent {
  profile: Profile;
  socials: SocialLink[];
  stack: StackArea[];
  services: Service[];
  process: ProcessStep[];
  experience: ExperienceItem[];
  education: EducationItem[];
}
