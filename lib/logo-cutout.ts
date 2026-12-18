// Turns an uploaded logo (often a square JPG/PNG with a solid or gradient
// background and lots of padding) into just the mark: the background that
// touches the image edges is made transparent, then the image is cropped to
// what is left. Works on raw RGBA pixels, so it runs the same in the browser
// (admin upload) and in a one-off script.

export type Pixels = { data: Uint8ClampedArray; width: number; height: number };

/** How far apart two neighbouring background pixels may be (follows gradients). */
const STEP = 14;
/** How far any background pixel may drift from the edge colour. */
const MAX_DRIFT = 150;
/** Edge pixels this close to the edge colour start the fill. */
const SEED = 48;
/** Colour distance over which an anti-aliased edge goes from clear to solid. */
const EDGE_RAMP = 90;

const dist = (d: Uint8ClampedArray, i: number, r: number, g: number, b: number) =>
  Math.sqrt((d[i] - r) ** 2 + (d[i + 1] - g) ** 2 + (d[i + 2] - b) ** 2);

function median(values: number[]) {
  const s = [...values].sort((a, b) => a - b);
  return s[s.length >> 1];
}

/** Removes the edge-connected background in place. Returns false if the image has no clear background. */
export function removeBackground({ data, width: w, height: h }: Pixels): boolean {
  const border: number[] = [];
  for (let x = 0; x < w; x++) border.push(x, (h - 1) * w + x);
  for (let y = 1; y < h - 1; y++) border.push(y * w, y * w + w - 1);

  // Already transparent around the edges: nothing to remove.
  if (border.filter((p) => data[p * 4 + 3] < 20).length > border.length / 2) return true;

  const [br, bg, bb] = [0, 1, 2].map((c) => median(border.map((p) => data[p * 4 + c])));
  const seeds = border.filter((p) => dist(data, p * 4, br, bg, bb) < SEED);
  // The edges are not one colour (a photo, a busy banner): leave it alone.
  if (seeds.length < border.length * 0.6) return false;

  const removed = new Uint8Array(w * h);
  const stack = seeds;
  for (const p of seeds) removed[p] = 1;
  while (stack.length) {
    const p = stack.pop()!;
    const x = p % w;
    const y = (p - x) / w;
    const i = p * 4;
    for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1]) {
      if (q < 0 || removed[q]) continue;
      const j = q * 4;
      if (dist(data, j, data[i], data[i + 1], data[i + 2]) < STEP && dist(data, j, br, bg, bb) < MAX_DRIFT) {
        removed[q] = 1;
        stack.push(q);
      }
    }
  }

  // Soften the cut: pixels next to the removed area are part background
  // (anti-aliasing), so give them partial alpha and take the background out of their colour.
  const alpha = new Float32Array(w * h).fill(1);
  for (let p = 0; p < w * h; p++) {
    if (removed[p]) {
      alpha[p] = 0;
      continue;
    }
    const x = p % w;
    let n = 0;
    let r = 0;
    let g = 0;
    let b = 0;
    for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) {
      if (q < 0 || q >= w * h || !removed[q]) continue;
      r += data[q * 4];
      g += data[q * 4 + 1];
      b += data[q * 4 + 2];
      n++;
    }
    if (!n) continue;
    r /= n;
    g /= n;
    b /= n;
    const a = Math.min(1, dist(data, p * 4, r, g, b) / EDGE_RAMP);
    alpha[p] = a;
    if (a > 0.05) {
      const i = p * 4;
      data[i] = (data[i] - r * (1 - a)) / a;
      data[i + 1] = (data[i + 1] - g * (1 - a)) / a;
      data[i + 2] = (data[i + 2] - b * (1 - a)) / a;
    }
  }
  for (let p = 0; p < w * h; p++) data[p * 4 + 3] = Math.round(data[p * 4 + 3] * alpha[p]);
  return true;
}

/** Bounding box of the visible pixels, with a little breathing room. */
export function visibleBounds({ data, width: w, height: h }: Pixels, padRatio = 0.04) {
  let x0 = w;
  let y0 = h;
  let x1 = -1;
  let y1 = -1;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (data[(y * w + x) * 4 + 3] > 24) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  if (x1 < 0) return { x: 0, y: 0, width: w, height: h };
  const pad = Math.round(Math.max(x1 - x0, y1 - y0) * padRatio);
  x0 = Math.max(0, x0 - pad);
  y0 = Math.max(0, y0 - pad);
  x1 = Math.min(w - 1, x1 + pad);
  y1 = Math.min(h - 1, y1 + pad);
  return { x: x0, y: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
}
