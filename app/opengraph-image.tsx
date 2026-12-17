import { ImageResponse } from "next/og";
import { personalInfo } from "@/data/personalInfo";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = personalInfo.name;

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "#F6F4EF", color: "#141413", fontFamily: "serif" }}>
        <div style={{ fontSize: 30, display: "flex" }}>{personalInfo.name}</div>
        <div style={{ fontSize: 64, lineHeight: 1.1, letterSpacing: -1.5, maxWidth: 1000 }}>{personalInfo.headline}</div>
        <div style={{ fontSize: 26, color: "#6B6964", display: "flex" }}>{personalInfo.intro}</div>
      </div>
    ),
    size
  );
}
