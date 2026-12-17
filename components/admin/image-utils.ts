// Resize + compress in the browser before upload (keeps requests well under Vercel's 4.5 MB limit).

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

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}
