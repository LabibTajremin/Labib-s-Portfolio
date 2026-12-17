import { ImageResponse } from "next/og";
import { getProject, projects } from "@/lib/content";
import { siteConfig } from "@/lib/utils";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Case study";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.id }));
}

export default function OgImage({ params }: { params: { slug: string } }) {
  const p = getProject(params.slug);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "#F6F1E8", color: "#1E1A15", fontFamily: "serif" }}>
        <div style={{ fontSize: 28, color: "#6B6054", display: "flex" }}>{`${siteConfig.name} \u00b7 Case study`}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 96, letterSpacing: -2, lineHeight: 1 }}>{p?.title ?? "Case study"}</div>
          <div style={{ fontSize: 34, color: "#6B6054", marginTop: 28, lineHeight: 1.3, maxWidth: 980 }}>{p?.summary ?? ""}</div>
        </div>
        <div style={{ fontSize: 26, color: "#1F5F5A", display: "flex" }}>{(p?.stack ?? []).join("  \u00b7  ")}</div>
      </div>
    ),
    size
  );
}
