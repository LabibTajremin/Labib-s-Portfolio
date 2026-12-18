// Resize + compress in the browser before upload (keeps requests well under Vercel's 4.5 MB limit).

import { removeBackground, visibleBounds } from "@/lib/logo-cutout";

export type Compressed = { data: string; type: string; width: number; height: number; name: string; previewUrl: string };

export async function compressImage(file: File, maxDim = 2000, quality = 0.85): Promise<Compressed> {
  if (file.type === "image/gif") {
    // Keep animation; just read dimensions.
    const bmp = await createImageBitmap(file);
    const data = await toBase64(file);
    return { data, type: file.type, width: bmp.width, height: bmp.height, name: file.name, previewUrl: URL.createObjectURL(file) };
  }
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, maxDim / Math.max(bmp.width, bmp.height));
  const width = Math.round(bmp.width * scale);
  const height = Math.round(bmp.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, width, height);
  let blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", quality));
  // Safari < 16 can't encode WebP; fall back to JPEG.
  if (!blob || blob.type !== "image/webp") blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", quality));
  if (!blob) throw new Error("Could not read this image");
  return { data: await toBase64(blob), type: blob.type, width, height, name: file.name, previewUrl: URL.createObjectURL(blob) };
}

/**
 * Logos: make the solid background around the mark transparent and crop to
 * the mark, so it can sit next to text in its real colours. Saved as WebP
 * (keeps transparency), or PNG where the browser can't encode WebP.
 */
export async function prepareLogo(file: File, maxDim = 400): Promise<Compressed> {
  if (file.type === "image/gif") return compressImage(file, maxDim);
  const bmp = await createImageBitmap(file);
  // Work at a bounded size: big enough for clean edges, small enough to be quick.
  const work = Math.min(1, 1000 / Math.max(bmp.width, bmp.height));
  const src = document.createElement("canvas");
  src.width = Math.round(bmp.width * work);
  src.height = Math.round(bmp.height * work);
  const sctx = src.getContext("2d", { willReadFrequently: true })!;
  sctx.drawImage(bmp, 0, 0, src.width, src.height);
  const pixels = sctx.getImageData(0, 0, src.width, src.height);
  removeBackground(pixels);
  sctx.putImageData(pixels, 0, 0);
  const box = visibleBounds(pixels);
  const scale = Math.min(1, maxDim / Math.max(box.width, box.height));
  const out = document.createElement("canvas");
  out.width = Math.max(1, Math.round(box.width * scale));
  out.height = Math.max(1, Math.round(box.height * scale));
  const octx = out.getContext("2d")!;
  octx.imageSmoothingQuality = "high";
  octx.drawImage(src, box.x, box.y, box.width, box.height, 0, 0, out.width, out.height);
  let blob = await new Promise<Blob | null>((r) => out.toBlob(r, "image/webp", 0.9));
  if (!blob || blob.type !== "image/webp") blob = await new Promise<Blob | null>((r) => out.toBlob(r, "image/png"));
  if (!blob) throw new Error("Could not read this image");
  const name = file.name.replace(/\.[^.]+$/, "") + (blob.type === "image/png" ? ".png" : ".webp");
  return { data: await toBase64(blob), type: blob.type, width: out.width, height: out.height, name, previewUrl: URL.createObjectURL(blob) };
}

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

/** Videos are uploaded as-is (no re-encoding), so keep them short: 3 MB fits Vercel's request limit after base64. */
export const MAX_VIDEO_BYTES = 3 * 1024 * 1024;

/** A PDF is stored as is: no resizing, just a size check. */
export async function readPdf(file: File): Promise<Compressed> {
  if (file.type !== "application/pdf") throw new Error("Use a PDF file");
  if (file.size > 3 * 1024 * 1024) throw new Error("The PDF must be under 3 MB. Export it again with smaller images, or use “Reduce file size”.");
  return { data: await toBase64(file), type: file.type, name: file.name, previewUrl: URL.createObjectURL(file), width: 0, height: 0 };
}

export async function readVideo(file: File): Promise<Compressed & { duration: number }> {
  if (!/^video\/(mp4|webm)$/.test(file.type)) throw new Error("Use an MP4 or WebM video");
  if (file.size > MAX_VIDEO_BYTES) throw new Error("Videos must be under 3 MB. A 3–5 second clip at 1280 px wide is plenty.");
  const previewUrl = URL.createObjectURL(file);
  const meta = await new Promise<{ width: number; height: number; duration: number }>((resolve, reject) => {
    const v = document.createElement("video");
    v.preload = "metadata";
    v.muted = true;
    v.onloadedmetadata = () => resolve({ width: v.videoWidth, height: v.videoHeight, duration: v.duration });
    v.onerror = () => reject(new Error("Could not read this video"));
    v.src = previewUrl;
  });
  return { data: await toBase64(file), type: file.type, name: file.name, previewUrl, ...meta };
}
