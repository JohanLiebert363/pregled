// Računanje sa bojama za birač: HSV, kontrast i prilagođavanje čitljivosti. Čista logika, bez React-a.
export type Hsv = { h: number; s: number; v: number };
export const isHex = (c: string) => /^#[0-9a-f]{6}$/i.test(c);
const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const hex = (c: number[]) => `#${c.map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('')}`.toUpperCase();

export function toHex({ h, s, v }: Hsv): string {
  const f = (n: number) => { const k = (n + h / 60) % 6; return 255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))); };
  return hex([f(5), f(3), f(1)]);
}
export function toHsv(c: string): Hsv {
  const [r, g, b] = rgb(c).map(v => v / 255), v = Math.max(r, g, b), d = v - Math.min(r, g, b);
  const h = !d ? 0 : v === r ? ((g - b) / d + 6) % 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: h * 60, s: v ? d / v : 0, v };
}
const light = (c: string) => { const [r, g, b] = rgb(c).map(v => v / 255).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a: string, b: string) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
/** Meša boju sa belom ili crnom samo koliko treba da se na podlozi `on` vidi sa kontrastom `min`. */
export function readable(c: string, on: string, min: number): string {
  const to = light(on) < 0.18 ? 255 : 0, base = rgb(c);
  for (let i = 0; i <= 50; i++) { const out = hex(base.map(v => v + ((to - v) * i) / 50)); if (contrast(out, on) >= min) return out; }
  return to ? '#FFFFFF' : '#000000';
}
/** Sjaj uz asistenta, sleva nadesno: plava pa ljubičasta, ili nijanse oko boje naglaska. */
export const AURORA = ['#3F7DF5', '#4FB3F7', '#7F7BF4', '#B78AF9'];
export function glowColors(accent: string | null): string[] {
  if (!accent || !isHex(accent)) return AURORA;
  const { h, s, v } = toHsv(accent);
  return [-24, 0, 20, 40].map((d, i) => toHex({ h: (h + d + 360) % 360, s: Math.min(1, s * (i === 1 ? 0.8 : 1)), v: Math.max(0.75, v) }));
}
