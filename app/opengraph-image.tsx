import { ImageResponse } from "next/og";
import { profile } from "@/lib/content";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = profile.name;

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "#F6F4EF", color: "#141413", fontFamily: "serif" }}>
        <div style={{ fontSize: 30, display: "flex" }}>{profile.name}</div>
        <div style={{ fontSize: 64, lineHeight: 1.1, letterSpacing: -1.5, maxWidth: 1000 }}>{profile.headline}</div>
        <div style={{ fontSize: 26, color: "#6B6964", display: "flex" }}>{profile.intro}</div>
      </div>
    ),
    size
  );
}
