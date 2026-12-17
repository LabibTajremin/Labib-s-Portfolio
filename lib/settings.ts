import type { SiteContent } from "@/types";

export type IntervalKey = "skillsInterval" | "testimonialsInterval" | "socialsInterval";

/** Seconds between slides when the admin has not set them. */
export const DEFAULT_INTERVALS: Record<IntervalKey, number> = {
  skillsInterval: 10,
  testimonialsInterval: 30,
  socialsInterval: 3
};

/** Allowed range in seconds for each interval, inclusive. */
export const INTERVAL_LIMITS: Record<IntervalKey, [number, number]> = {
  skillsInterval: [3, 120],
  testimonialsInterval: [3, 120],
  socialsInterval: [1, 30]
};

/** Seconds between slides, from site settings, with defaults. */
export function intervals(site: SiteContent) {
  return {
    skills: site.settings?.skillsInterval || DEFAULT_INTERVALS.skillsInterval,
    testimonials: site.settings?.testimonialsInterval || DEFAULT_INTERVALS.testimonialsInterval,
    socials: site.settings?.socialsInterval || DEFAULT_INTERVALS.socialsInterval
  };
}
