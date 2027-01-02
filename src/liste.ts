// Liste u nazivu obaveze, „plati porez #posao”, i matrica hitno/važno. Čista logika.
import { addDays, dayKey, type Task } from './brief.ts';
import { plain } from './assistant.ts';

const TAG = /(^|\s)#([\p{L}\d][\p{L}\d_-]{0,23})/gu;
/** Liste iz naziva, bez ponavljanja. „#1” je broj, a ne lista. */
export const tagsOf = (title: string): string[] => { const seen = new Map<string, string>(); for (const m of title.matchAll(TAG)) if (/\p{L}/u.test(m[2])) seen.has(plain(m[2])) || seen.set(plain(m[2]), m[2]); return [...seen.values()]; };
export const bare = (title: string) => title.replace(TAG, (all, sp, t) => (/\p{L}/u.test(t) ? sp : all)).replace(/\s+/g, ' ').trim() || title;
export const inTag = (title: string, tag: string) => tagsOf(title).some(t => plain(t) === plain(tag));
/** Liste otvorenih obaveza, najpunije prvo. Ponavljana se broji jednom. */
export function lists(tasks: Task[]): { tag: string; n: number }[] { const by = new Map<string, { tag: string; ids: Set<string> }>(); for (const t of tasks) if (!t.done) for (const tag of tagsOf(t.title)) { const k = plain(tag), g = by.get(k) ?? { tag, ids: new Set() }; g.ids.add(t.id.split('@')[0]); by.set(k, g); } return [...by.values()].map(g => ({ tag: g.tag, n: g.ids.size })).sort((a, b) => b.n - a.n || a.tag.localeCompare(b.tag)); }

/** a: hitno i važno, b: važno, c: hitno, d: ni jedno ni drugo. */
export type Box = 'a' | 'b' | 'c' | 'd';
export const BOXES = { a: ['Uradi odmah', 'Hitno i važno'], b: ['Isplaniraj', 'Važno, nije hitno'], c: ['Skrati ili predaj', 'Hitno, nije važno'], d: ['Pusti', 'Nije ni hitno ni važno'] } as const;
export type Matrix = { put: Record<string, Box> };
export const MATRICA = 'matrica', NO_MATRIX: Matrix = { put: {} };
/** Dok je korisnik ne premesti: hitno je do sutra, a važno je ono što je među tri najvažnije, nosi više poena ili ne odustaje. */
export function boxOf(t: Task, m: Matrix, now: Date, top: string[]): Box { const id = t.id.split('@')[0], own = m.put[id]; if (own) return own; const soon = t.date <= dayKey(addDays(now, 1)), big = top.includes(id) || top.includes(t.id) || (t.poeni ?? 0) >= 20 || !!t.uporno; return big ? (soon ? 'a' : 'b') : soon ? 'c' : 'd'; }
export function boxes(tasks: Task[], m: Matrix, now: Date, top: string[]): Record<Box, Task[]> { const out: Record<Box, Task[]> = { a: [], b: [], c: [], d: [] }, seen = new Set<string>(), far = dayKey(addDays(now, 30)); for (const t of [...tasks].sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? '99').localeCompare(b.time ?? '99'))) { const id = t.id.split('@')[0]; if (t.done || t.date > far || seen.has(id)) continue; seen.add(id); out[boxOf(t, m, now, top)].push(t); } return out; }
/** Obrisane obaveze se usput izbace. */
export const place = (m: Matrix, t: Task, b: Box, all: Task[]): Matrix => { const live = new Set(all.map(q => q.id.split('@')[0])); return { put: { ...Object.fromEntries(Object.entries(m.put).filter(([k]) => live.has(k))), [t.id.split('@')[0]]: b } }; };
