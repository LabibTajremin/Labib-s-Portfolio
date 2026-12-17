import type { MetadataRoute } from "next";
import { caseStudyProjects } from "@/data/projects";
import { siteConfig } from "@/lib/utils";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteConfig.url, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
    ...caseStudyProjects.map((p) => ({
      url: `${siteConfig.url}/work/${p.id}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: p.tier === "selected" ? 0.8 : 0.6
    }))
  ];
}
