import type { Project, SiteContent } from "@/types";
import { DEFAULT_INTERVALS, INTERVAL_LIMITS, type IntervalKey } from "@/lib/settings";

// Light validation so a bad save can't break the build. Throws a readable message.

const str = (v: unknown, field: string, max = 5000): string => {
  if (v === undefined || v === null) return "";
  if (typeof v !== "string") throw new Error(`${field} must be text`);
  if (v.length > max) throw new Error(`${field} is too long`);
  return v.trim();
};
const strArr = (v: unknown, field: string): string[] => {
  if (v === undefined || v === null) return [];
  if (!Array.isArray(v)) throw new Error(`${field} must be a list`);
  return v.map((x, i) => str(x, `${field}[${i}]`)).filter(Boolean);
};
const url = (v: unknown, field: string) => {
  const s = str(v, field, 600);
  if (s && !/^(https?:\/\/|mailto:|tel:|\/)/i.test(s)) throw new Error(`${field} must start with https://, mailto:, tel: or /`);
  return s;
};
const opt = (s: string) => (s ? s : undefined);

/** Seconds between slides: whole numbers inside the key's allowed range. */
const secs = (v: unknown, key: IntervalKey) => {
  const n = Math.round(Number(v));
  const [min, max] = INTERVAL_LIMITS[key];
  return Number.isFinite(n) && n > 0 ? Math.min(max, Math.max(min, n)) : DEFAULT_INTERVALS[key];
};

export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function validateSite(input: unknown): SiteContent {
  const s = input as SiteContent;
  if (!s || typeof s !== "object" || !s.profile) throw new Error("Missing profile");
  const p = s.profile;
  return {
    profile: {
      name: str(p.name, "Name", 120) || (() => { throw new Error("Name is required"); })(),
      title: str(p.title, "Title", 200),
      headline: str(p.headline, "Headline", 400),
      intro: str(p.intro, "Intro", 600),
      about: strArr(p.about, "About"),
      location: str(p.location, "Location", 200),
      email: str(p.email, "Email", 200),
      phone: str(p.phone, "Phone", 60),
      availability: str(p.availability, "Availability", 200),
      photo: url(p.photo, "Photo"),
      resume: opt(url(p.resume, "Resume"))
    },
    socials: (s.socials ?? []).map((l, i) => ({
      id: l.id,
      name: str(l.name, `Social ${i + 1} name`, 60),
      url: url(l.url, `${l.name} URL`),
      handle: str(l.handle, `${l.name} handle`, 120),
      enabled: Boolean(l.enabled),
      avatar: url(l.avatar, `${l.name} picture`)
    })),
    settings: {
      skillsInterval: secs(s.settings?.skillsInterval, "skillsInterval"),
      testimonialsInterval: secs(s.settings?.testimonialsInterval, "testimonialsInterval"),
      socialsInterval: secs(s.settings?.socialsInterval, "socialsInterval")
    },
    skills: (s.skills ?? []).map((c, i) => ({
      id: str(c.id, `Skill category ${i + 1} id`, 80) || `skills-${i + 1}`,
      title: str(c.title, `Skill category ${i + 1} title`, 80),
      note: str(c.note, `Skill category ${i + 1} note`, 160),
      groups: (c.groups ?? []).map((g, j) => ({
        name: str(g.name, `Skill group ${j + 1} name`, 80),
        items: strArr(g.items, `${g.name || "Skill group"} items`)
      })).filter((g) => g.name || g.items.length)
    })),
    services: (s.services ?? []).map((x, i) => ({
      id: str(x.id, `Service ${i + 1} id`, 80) || `service-${i + 1}`,
      title: str(x.title, `Service ${i + 1} title`, 120),
      description: str(x.description, `Service ${i + 1} description`, 800),
      startingPrice: opt(str(x.startingPrice, `Service ${i + 1} price`, 60))
    })),
    process: (s.process ?? []).map((x, i) => ({ title: str(x.title, `Step ${i + 1} title`, 120), description: str(x.description, `Step ${i + 1}`, 600) })),
    experience: (s.experience ?? []).map((x, i) => ({
      id: str(x.id, `Experience ${i + 1} id`, 80) || `exp-${i + 1}`,
      role: str(x.role, "Role", 120),
      company: str(x.company, "Company", 120),
      period: str(x.period, "Period", 60),
      summary: str(x.summary, "Summary", 600),
      stack: strArr(x.stack, "Stack"),
      logo: opt(url(x.logo, "Logo"))
    })),
    education: (s.education ?? []).map((x) => ({
      degree: str(x.degree, "Degree", 200),
      school: str(x.school, "School", 200),
      period: str(x.period, "Period", 60),
      grade: str(x.grade, "Grade", 60),
      logo: opt(url(x.logo, "Logo"))
    }))
  };
}

function testimonial(t: NonNullable<Project["testimonials"]>[number] | undefined, label: string) {
  if (!t) return undefined;
  const quote = str(t.quote, `${label} testimonial`, 1200);
  if (!quote) return undefined;
  return {
    quote,
    author: str(t.author, "Testimonial name", 120),
    role: str(t.role, "Testimonial role", 120),
    company: str(t.company, "Testimonial company", 120),
    url: url(t.url, `${label} testimonial link`),
    rating: Math.min(5, Math.max(1, Math.round(Number(t.rating) || 5))),
    approved: Boolean(t.approved),
    logo: opt(url(t.logo, "Testimonial logo"))
  };
}

export function validateProjects(input: unknown): Project[] {
  if (!Array.isArray(input)) throw new Error("Projects must be a list");
  const seen = new Set<string>();
  return input.map((raw, i) => {
    const p = raw as Project;
    const label = p?.title ? `“${p.title}”` : `Project ${i + 1}`;
    const id = str(p.id, `${label} slug`, 80);
    if (!SLUG.test(id)) throw new Error(`${label}: the slug may only use a–z, 0–9 and dashes`);
    if (seen.has(id)) throw new Error(`Two projects use the slug “${id}”`);
    seen.add(id);
    if (!str(p.title, `${label} title`)) throw new Error(`${label}: title is required`);
    if (!["own", "client", "company"].includes(p.context)) throw new Error(`${label}: pick who it was for`);
    const cs = p.caseStudy ?? {};
    const caseStudy = {
      problem: opt(str(cs.problem, "Problem")),
      builtTitle: opt(str(cs.builtTitle, "Built title", 200)),
      built: strArr(cs.built, "What I built"),
      architecture: cs.architecture,
      decisions: strArr(cs.decisions, "Key decisions"),
      statusTitle: opt(str(cs.statusTitle, "Status title", 200)),
      status: opt(str(cs.status, "Status"))
    };
    const cleanCs = Object.fromEntries(
      Object.entries(caseStudy).filter(([, v]) => (Array.isArray(v) ? v.length : v !== undefined))
    );
    const out: Project = {
      id,
      title: str(p.title, "Title", 120),
      summary: str(p.summary, "Summary", 600),
      kind: str(p.kind, "Kind", 80),
      year: str(p.year, "Year", 20),
      role: str(p.role, "Role", 120),
      stack: strArr(p.stack, "Stack"),
      context: p.context,
      featured: Boolean(p.featured),
      previewUrl: opt(str(p.previewUrl, "Preview URL", 200)),
      repoUrl: opt(url(p.repoUrl, `${label} repo URL`)),
      liveUrl: opt(url(p.liveUrl, `${label} live URL`)),
      liveLinks: (p.liveLinks ?? [])
        .map((l, j) => ({ label: str(l.label, `${label} live link ${j + 1} name`, 80), url: url(l.url, `${label} live link ${j + 1}`) }))
        .filter((l) => l.url),
      screenshots: (p.screenshots ?? []).map((s, j) => ({
        src: url(s.src, `${label} image ${j + 1}`) || (() => { throw new Error(`${label}: image ${j + 1} has no file`); })(),
        alt: str(s.alt, "Alt text", 300) || `${p.title} screenshot ${j + 1}`,
        width: Math.max(1, Math.round(Number(s.width) || 1600)),
        height: Math.max(1, Math.round(Number(s.height) || 1000)),
        device: s.device === "phone" ? "phone" : "browser",
        ...(s.kind === "video" ? { kind: "video" as const } : {}),
        ...(s.poster ? { poster: url(s.poster, `${label} image ${j + 1} poster`) } : {})
      })),
      screenshotNote: opt(str(p.screenshotNote, "Screenshot note", 400)),
      caseStudy: Object.keys(cleanCs).length ? cleanCs : undefined,
      testimonials: (p.testimonials ?? []).map((t) => testimonial(t, label)).filter((t): t is NonNullable<typeof t> => Boolean(t))
    };
    if (!out.screenshots!.length) delete out.screenshots;
    if (!out.testimonials!.length) delete out.testimonials;
    if (!out.liveLinks!.length) delete out.liveLinks;
    (Object.keys(out) as (keyof Project)[]).forEach((k) => out[k] === undefined && delete out[k]);
    return out;
  });
}
