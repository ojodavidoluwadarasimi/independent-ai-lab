import { colourDistance, complementary, rgbToHex, type RGB } from "../../utils/color";

export interface PixelData {
  data: ArrayLike<number>;
  width: number;
  height: number;
}

export interface Palette {
  dominant: string[]; // most common distinct colours, most common first
  complementary: string[]; // generated from the dominant colours
}

/** Bucket pixels to 4 bits per channel, then pick the most common buckets that are visibly different from each other. */
export function extractPalette(img: PixelData, count = 5, minDistance = 48): Palette {
  const buckets = new Map<number, { n: number; r: number; g: number; b: number }>();
  const step = Math.max(1, Math.floor((img.width * img.height) / 40000)); // sample at most ~40k pixels
  for (let p = 0; p < img.width * img.height; p += step) {
    const i = p * 4;
    if ((img.data[i + 3] ?? 255) < 128) continue; // ignore transparent pixels
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const cur = buckets.get(key);
    if (cur) { cur.n++; cur.r += r; cur.g += g; cur.b += b; }
    else buckets.set(key, { n: 1, r, g, b });
  }
  const ranked = [...buckets.values()].sort((a, b) => b.n - a.n);
  const dominant: string[] = [];
  for (const k of ranked) {
    const hex = rgbToHex([k.r / k.n, k.g / k.n, k.b / k.n] as RGB);
    if (dominant.every((d) => colourDistance(d, hex) >= minDistance)) dominant.push(hex);
    if (dominant.length === count) break;
  }
  const comp: string[] = [];
  for (const d of dominant.slice(0, 3)) comp.push(complementary(d));
  return { dominant, complementary: comp };
}
