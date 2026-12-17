import type { MetadataRoute } from "next";
import { projects } from "@/lib/content";
import { siteConfig } from "@/lib/utils";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteConfig.url, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
    { url: `${siteConfig.url}/work`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.9 },
    ...projects.map((p) => ({
      url: `${siteConfig.url}/work/${p.id}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: p.featured ? 0.8 : 0.6
    }))
  ];
}
