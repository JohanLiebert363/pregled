// Trčanje uz GPS: od tačaka do puta, tempa i crteža. Čista logika.
import type { Run } from './trening.ts';

export type Dot = [lat: number, lon: number, t: number];
/** Trčanje koje traje. `off` je vreme na pauzi, a `cut` mesta u nizu tačaka gde počinje nov deo, da se pauza ne računa kao pretrčano. */
export type Live = { at: number; dots: Dot[]; cut: number[]; off: number; stop: number | null; km: number };
export const TRKA = 'trka', MOST = 20_000;
const R = 6371008.8, rad = (d: number) => (d * Math.PI) / 180;
export function meters(a: readonly number[], b: readonly number[]): number { const x = rad(b[0] - a[0]), y = rad(b[1] - a[1]), h = Math.sin(x / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(y / 2) ** 2; return 2 * R * Math.asin(Math.min(1, Math.sqrt(h))); }
export const begin = (t: number): Live => ({ at: t, dots: [], cut: [0], off: 0, stop: null, km: 0 });
/** Nova tačka. Netačne, preblizu i nemoguće brze se preskaču, jer GPS luta i dok se stoji. */
export function step(v: Live, p: { lat: number; lon: number; t: number; /** Koliko metara može da promaši. */ near?: number | null }): Live {
  if (v.stop !== null || (p.near ?? 0) > 35 || p.t < v.at - 5000 || v.dots.length >= MOST) return v;
  const last = v.dots.at(-1), dot: Dot = [p.lat, p.lon, p.t]; if (!last || v.cut.at(-1) === v.dots.length) return { ...v, dots: [...v.dots, dot] };
  const m = meters(last, dot), s = (p.t - last[2]) / 1000; if (s <= 0 || m < Math.max(4, Math.min(12, (p.near ?? 0) / 3)) || m / s > 12) return v;
  return { ...v, dots: [...v.dots, dot], km: v.km + m / 1000 };
}
export const pause = (v: Live, t: number): Live => (v.stop === null ? { ...v, stop: t } : v);
export const resume = (v: Live, t: number): Live => (v.stop === null ? v : { ...v, off: v.off + t - v.stop, stop: null, cut: v.cut.at(-1) === v.dots.length ? v.cut : [...v.cut, v.dots.length] });
/** Sekunde u pokretu. */
export const seconds = (v: Live, now: number) => Math.max(0, Math.round(((v.stop ?? now) - v.at - v.off) / 1000));
export const sayTime = (s: number) => { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), q = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${q}` : `${m}:${q}`; };
/** Tempo poslednjih oko 200 metara, u minutima po kilometru. */
export function paceNow(v: Live): number | null { const from = v.cut.at(-1) ?? 0; let m = 0; for (let i = v.dots.length - 1; i > from; i--) { m += meters(v.dots[i - 1], v.dots[i]); if (m >= 200) return (v.dots.at(-1)![2] - v.dots[i - 1][2]) / 60e3 / (m / 1000); } return null; }
/** Vreme svakog celog kilometra, u sekundama. */
export function splits(v: Live): number[] {
  const out: number[] = []; let m = 0, run = 0, mark = 0;
  for (let i = 1; i < v.dots.length; i++) { if (v.cut.includes(i)) continue; const d = meters(v.dots[i - 1], v.dots[i]), s = (v.dots[i][2] - v.dots[i - 1][2]) / 1000; let need = (out.length + 1) * 1000 - m; while (d > 0 && d >= need) { const at = run + (s * need) / d; out.push(Math.round(at - mark)); mark = at; need += 1000; } m += d; run += s; }
  return out;
}
/** Daglas-Pojker: isti oblik sa manje tačaka. */
function thin(l: number[][], off: number): number[][] {
  if (l.length < 3) return l; const a = l[0], b = l.at(-1)!, k = Math.cos(rad(a[0])), dx = (b[1] - a[1]) * k, dy = b[0] - a[0], len = Math.hypot(dx, dy); let far = 0, at = 0;
  for (let i = 1; i < l.length - 1; i++) { const x = (l[i][1] - a[1]) * k, y = l[i][0] - a[0], d = (len ? Math.abs(x * dy - y * dx) / len : Math.hypot(x, y)) * 111_320; if (d > far) { far = d; at = i; } }
  return far <= off ? [a, b] : [...thin(l.slice(0, at + 1), off).slice(0, -1), ...thin(l.slice(at), off)];
}
/** Put u kratkom zapisu: delovi razdvojeni sa „|”, a u delu razlike u stohiljaditim delovima stepena, oko jednog metra. */
export function pack(v: Live): string {
  let off = 4; for (;;) { const parts = v.cut.map((c, i) => v.dots.slice(c, v.cut[i + 1] ?? v.dots.length)).filter(p => p.length > 1).map(p => thin(p, off)); if (parts.reduce((n, p) => n + p.length, 0) <= 600 || off > 200) return parts.map(p => { let a = 0, b = 0; return p.map(d => { const x = Math.round(d[0] * 1e5), y = Math.round(d[1] * 1e5), s = `${(x - a).toString(36)},${(y - b).toString(36)}`; a = x; b = y; return s; }).join(' '); }).join('|'); off *= 1.6; }
}
export const unpack = (s: string): number[][][] => s.split('|').filter(Boolean).map(p => { let a = 0, b = 0; return p.split(' ').map(q => { const [x, y] = q.split(',').map(n => parseInt(n, 36)); a += x; b += y; return [a / 1e5, b / 1e5]; }); });
/** Delovi puta kao SVG, u okviru w puta h. */
export function draw(parts: number[][][], w: number, h: number, pad = 16): { d: string; from: [number, number]; to: [number, number] } | null {
  const all = parts.flat(); if (all.length < 2) return null; const k = Math.cos(rad(all[0][0])), xs = all.map(p => p[1] * k), ys = all.map(p => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), z = Math.min((w - 2 * pad) / Math.max(x1 - x0, 1e-6), (h - 2 * pad) / Math.max(y1 - y0, 1e-6));
  const at = (p: number[]): [number, number] => [w / 2 + (p[1] * k - (x0 + x1) / 2) * z, h / 2 - (p[0] - (y0 + y1) / 2) * z]; return { d: parts.map(p => p.map((q, i) => `${i ? 'L' : 'M'}${at(q).map(n => n.toFixed(1)).join(' ')}`).join('')).join(''), from: at(all[0]), to: at(all.at(-1)!) };
}
/** Gotovo trčanje. null ako je kraće od 50 metara. */
export function finish(v: Live, now: number, day: string): Run | null { const s = seconds(v, now); return v.km < 0.05 || s < 10 ? null : { id: `${v.at}`, d: day, km: Math.round(v.km * 100) / 100, min: Math.round((s / 60) * 100) / 100, path: pack(v), parts: splits(v) }; }
