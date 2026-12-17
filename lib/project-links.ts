import type { Project } from "@/types";

const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "");

/** Every live site for a project: its liveLinks, or else its single liveUrl. */
export function liveLinksOf(p: Project): { label: string; url: string; host: string }[] {
  const list = p.liveLinks?.length ? p.liveLinks : p.liveUrl ? [{ label: p.context === "client" ? "Live site" : "Live demo", url: p.liveUrl }] : [];
  return list.map((l) => ({ ...l, host: host(l.url) }));
}
