// Povezane beleške: [[naslov]] u tekstu, ili pomenut naslov druge beleške. Mapa se slaže na telefonu, uvek isto za iste beleške.
import { plain } from './assistant.ts';
import { parts, type Zapis } from './zapisi.ts';

const SHORTEST = 4;
export type Edge = [string, string];
const words = (s: string) => ` ${plain(s).replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `;
/** Svaka veza jednom, bez smera. */
export function edgesOf(list: Zapis[]): Edge[] {
  const all = list.map(z => ({ id: z.id, name: words(parts(z.text).title.replace(/\[\[|\]\]/g, '')), text: words(z.text) })), out: Edge[] = [];
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j], says = (x: typeof a, y: typeof a) => y.name.trim().length >= SHORTEST && x.text.includes(y.name); if (says(a, b) || says(b, a)) out.push([a.id, b.id]); }
  return out;
}
export const near = (list: Zapis[], id: string): Zapis[] => { const ids = new Set(edgesOf(list).flatMap(([a, b]) => (a === id ? [b] : b === id ? [a] : []))); return list.filter(z => ids.has(z.id)); };
/** Dodaje vezu na kraj teksta. */
export const tie = (text: string, title: string) => `${text.trimEnd()}\n[[${title}]]`;
/** Najviše toliko beleški na mapi: prvo povezane, pa najnovije. */
export const MOST_ON_MAP = 60;
export function onMap(list: Zapis[]): { notes: Zapis[]; edges: Edge[] } {
  const edges = edgesOf(list), tied = new Map<string, number>(); for (const e of edges) for (const id of e) tied.set(id, (tied.get(id) ?? 0) + 1);
  const notes = [...list].sort((a, b) => (tied.get(b.id) ?? 0) - (tied.get(a.id) ?? 0) || b.at - a.at).slice(0, MOST_ON_MAP), ids = new Set(notes.map(z => z.id));
  return { notes, edges: edges.filter(([a, b]) => ids.has(a) && ids.has(b)) };
}
/** Mesta od 0 do 1: povezane se privlače, a sve se međusobno odbijaju. */
export function layout(ids: string[], edges: Edge[]): Map<string, { x: number; y: number }> {
  const n = ids.length, at = new Map(ids.map((id, i) => [id, i])), p = ids.map((_, i) => { const r = 0.45 * Math.sqrt((i + 0.5) / n), a = i * 2.39996; return { x: r * Math.cos(a), y: r * Math.sin(a) }; }), k = 0.75 / Math.sqrt(Math.max(1, n));
  for (let step = 0; step < 160 && n > 1; step++) {
    const f = p.map(q => ({ x: -q.x * 0.35, y: -q.y * 0.35 })), heat = 0.05 * (1 - step / 160);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const dx = p[i].x - p[j].x, dy = p[i].y - p[j].y, d = Math.max(0.01, Math.hypot(dx, dy)), w = (k * k) / (d * d); f[i].x += dx * w; f[i].y += dy * w; f[j].x -= dx * w; f[j].y -= dy * w; }
    for (const [a, b] of edges) { const i = at.get(a)!, j = at.get(b)!, dx = p[i].x - p[j].x, dy = p[i].y - p[j].y, w = Math.hypot(dx, dy) / k; f[i].x -= dx * w; f[i].y -= dy * w; f[j].x += dx * w; f[j].y += dy * w; }
    for (let i = 0; i < n; i++) { const d = Math.hypot(f[i].x, f[i].y) || 1, m = Math.min(d, heat); p[i].x += (f[i].x / d) * m; p[i].y += (f[i].y / d) * m; }
  }
  const xs = p.map(q => q.x), ys = p.map(q => q.y), fit = (v: number, l: number[]) => { const a = Math.min(...l), b = Math.max(...l); return b - a < 1e-6 ? 0.5 : (v - a) / (b - a); };
  return new Map(ids.map((id, i) => [id, { x: fit(p[i].x, xs), y: fit(p[i].y, ys) }]));
}
