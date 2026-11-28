/**
 * Procedural background composition. The output is built only from numbers and validated #rrggbb colours,
 * so no user supplied text ever reaches the SVG or CSS.
 */
import { darken, hexToRgb, isHex, mix } from "../../utils/color";

export interface StudioParams {
  colors: string[]; // 1 to 8 colours, #rrggbb
  intensity: number; // 0..100 blob opacity
  angle: number; // 0..360 base gradient direction
  glow: number; // 0..100 blob size
  blur: number; // 0..100 softness
  texture: number; // 0..100 grain
  layers: number; // 1..6 blobs
}

export const DEFAULT_PARAMS: StudioParams = {
  colors: ["#10b981", "#0f766e", "#14532d", "#34d399"],
  intensity: 70,
  angle: 160,
  glow: 55,
  blur: 60,
  texture: 25,
  layers: 4,
};

const clamp = (v: number, a: number, b: number) => (Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : a);

export function sanitize(p: StudioParams): StudioParams {
  const colors = p.colors.filter(isHex).slice(0, 8);
  return {
    colors: colors.length ? colors : DEFAULT_PARAMS.colors,
    intensity: clamp(p.intensity, 0, 100),
    angle: clamp(p.angle, 0, 360),
    glow: clamp(p.glow, 0, 100),
    blur: clamp(p.blur, 0, 100),
    texture: clamp(p.texture, 0, 100),
    layers: Math.round(clamp(p.layers, 1, 6)),
  };
}

interface Blob { x: number; y: number; r: number; color: string }

function blobs(p: StudioParams): Blob[] {
  const out: Blob[] = [];
  for (let i = 0; i < p.layers; i++) {
    const t = (p.angle / 360) * Math.PI * 2 + (i / p.layers) * Math.PI * 2;
    out.push({
      x: 50 + Math.cos(t) * 34,
      y: 50 + Math.sin(t * 1.3) * 30,
      r: 28 + p.glow * 0.45 + (i % 2) * 8,
      color: p.colors[i % p.colors.length],
    });
  }
  return out;
}

function base(p: StudioParams): [string, string] {
  const first = p.colors[0], last = p.colors[p.colors.length - 1];
  return [darken(first, 0.88), darken(mix(first, last, 0.5), 0.8)];
}

const n = (v: number, d = 2) => Number(v.toFixed(d));

export function buildSvg(raw: StudioParams, width = 1600, height = 1000): string {
  const p = sanitize(raw);
  const [b1, b2] = base(p);
  const list = blobs(p);
  const a = (p.angle * Math.PI) / 180;
  const x2 = n(50 + Math.cos(a) * 50), y2 = n(50 + Math.sin(a) * 50);
  const defs = list
    .map((b, i) => `<radialGradient id="g${i}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${b.color}" stop-opacity="1"/><stop offset="1" stop-color="${b.color}" stop-opacity="0"/></radialGradient>`)
    .join("");
  const circles = list
    .map((b, i) => `<circle cx="${n((b.x / 100) * width)}" cy="${n((b.y / 100) * height)}" r="${n((b.r / 100) * Math.max(width, height) * 0.55)}" fill="url(#g${i})"/>`)
    .join("");
  const blurStd = n((p.blur / 100) * 60);
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice">`,
    `<defs><linearGradient id="base" x1="${n(100 - x2)}%" y1="${n(100 - y2)}%" x2="${x2}%" y2="${y2}%"><stop offset="0" stop-color="${b1}"/><stop offset="1" stop-color="${b2}"/></linearGradient>`,
    defs,
    `<filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${blurStd}"/></filter>`,
    `<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter></defs>`,
    `<rect width="100%" height="100%" fill="url(#base)"/>`,
    `<g opacity="${n(p.intensity / 100)}" filter="url(#soft)">${circles}</g>`,
    p.texture > 0 ? `<rect width="100%" height="100%" filter="url(#grain)" opacity="${n(p.texture / 400, 3)}"/>` : "",
    `</svg>`,
  ].join("");
}

const rgba = (hex: string, a: number) => {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${n(a)})`;
};

export function buildCss(raw: StudioParams): string {
  const p = sanitize(raw);
  const [b1, b2] = base(p);
  const soft = 1 + p.blur / 120; // blur is approximated by stretching the gradient fade
  const layers = blobs(p).map(
    (b) => `radial-gradient(circle at ${n(b.x)}% ${n(b.y)}%, ${rgba(b.color, p.intensity / 100)} 0%, transparent ${n(Math.min(95, b.r * soft))}%)`,
  );
  const grain = p.texture > 0
    ? [`url("data:image/svg+xml,${encodeURIComponent(
        `<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)' opacity='${n(p.texture / 400, 3)}'/></svg>`,
      )}")`]
    : [];
  const all = [...grain, ...layers, `linear-gradient(${Math.round(p.angle)}deg, ${b1}, ${b2})`];
  return `background: ${all.join(",\n  ")};\nbackground-color: ${b1};`;
}

export const svgToDataUri = (svg: string): string => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
