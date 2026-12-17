import { NextResponse } from "next/server";
import { storageMode, storeImage } from "@/lib/admin/storage";
import { SLUG } from "@/lib/admin/validate";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const TYPES: Record<string, string> = { "image/webp": "webp", "image/png": "png", "image/jpeg": "jpg", "image/gif": "gif", "video/mp4": "mp4", "video/webm": "webm", "application/pdf": "pdf" };
// Sent as base64 (about a third larger), and Vercel caps request bodies at 4.5 MB.
const MAX = 3 * 1024 * 1024;

export async function POST(req: Request) {
  if (storageMode() === "none") {
    return NextResponse.json({ error: "Uploads are not set up. Add GITHUB_TOKEN in the Vercel project settings." }, { status: 503 });
  }
  const { folder, name, type, data } = (await req.json().catch(() => ({}))) as {
    folder?: string;
    name?: string;
    type?: string;
    data?: string;
  };
  const ext = type ? TYPES[type] : undefined;
  if (!ext || typeof data !== "string") return NextResponse.json({ error: "Use a PNG, JPG, WebP or GIF image, an MP4 or WebM video, or a PDF" }, { status: 400 });

  // folder is "uploads" or "projects/<slug>"
  const m = /^projects\/([a-z0-9-]+)$/.exec(folder ?? "");
  if (folder !== "uploads" && !(m && SLUG.test(m[1]!))) return NextResponse.json({ error: "Bad folder" }, { status: 400 });

  const buf = Buffer.from(data, "base64");
  if (!buf.length || buf.length > MAX) return NextResponse.json({ error: "Files must be under 3 MB (keep videos to a few seconds)" }, { status: 413 });

  const base = (name ?? "image")
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "image";
  const file = `${base}-${Date.now().toString(36)}.${ext}`;
  const repoPath = `public/${folder}/${file}`;
  try {
    const { blobSha } = await storeImage(repoPath, buf);
    return NextResponse.json({ src: `/${folder}/${file}`, path: repoPath, blobSha });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
