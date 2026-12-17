import siteJson from "@/content/site.json";
import projectsJson from "@/content/projects.json";
import type { Project, SiteContent } from "@/types";

// Content lives in /content/*.json so the admin panel can edit it.
// It is read at build time; saving in the admin panel commits the JSON and
// Vercel rebuilds the site.
export const site = siteJson as SiteContent;
/** In display order (the admin panel can reorder). */
export const projects = projectsJson as Project[];

export const profile = site.profile;
export const visibleSocials = site.socials.filter((s) => s.enabled && s.url);

export const featuredProjects = projects.filter((p) => p.featured);

export function getProject(id: string) {
  return projects.find((p) => p.id === id);
}

export function nextProject(id: string) {
  const i = projects.findIndex((p) => p.id === id);
  return projects[(i + 1) % projects.length];
}

export const contextLabel: Record<Project["context"], string> = {
  client: "Client work",
  own: "Personal",
  company: "Company work"
};

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}
