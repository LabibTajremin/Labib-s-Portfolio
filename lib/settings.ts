import type { SiteContent } from "@/types";

/** Seconds between slides when the admin has not set them. */
export const DEFAULT_INTERVALS = { skillsInterval: 10, testimonialsInterval: 30 };

/** Seconds between slides, from site settings, with defaults. */
export function intervals(site: SiteContent) {
  return {
    skills: site.settings?.skillsInterval || DEFAULT_INTERVALS.skillsInterval,
    testimonials: site.settings?.testimonialsInterval || DEFAULT_INTERVALS.testimonialsInterval
  };
}
