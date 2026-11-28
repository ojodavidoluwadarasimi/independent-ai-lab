import type { PixelData } from "./palette";

export const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
export const MAX_BYTES = 8 * 1024 * 1024;
export const MAX_PIXELS = 40_000_000;

export function validateFile(file: { type: string; size: number }): string | null {
  if (!ACCEPTED_TYPES.includes(file.type)) return "Please use a PNG, JPEG, WebP or GIF image.";
  if (file.size === 0) return "That file is empty.";
  if (file.size > MAX_BYTES) return `That image is larger than ${MAX_BYTES / 1024 / 1024} MB.`;
  return null;
}

/** Reads a file entirely in the browser (nothing is uploaded) and returns downscaled pixels. */
export async function readPixels(file: File): Promise<{ url: string; pixels: PixelData }> {
  const problem = validateFile(file);
  if (problem) throw new Error(problem);
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("That image could not be read. It may be corrupt."));
      img.src = url;
    });
    if (img.naturalWidth * img.naturalHeight > MAX_PIXELS) throw new Error("That image has too many pixels. Try a smaller one.");
    const scale = Math.min(1, 160 / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale)), h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("Canvas is not available in this browser.");
    ctx.drawImage(img, 0, 0, w, h);
    return { url, pixels: { data: ctx.getImageData(0, 0, w, h).data, width: w, height: h } };
  } catch (e) {
    URL.revokeObjectURL(url);
    throw e;
  }
}
