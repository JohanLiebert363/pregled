// Ceo mesec odjednom: šta čeka, šta je urađeno, koliko je potrošeno, navike i raspoloženje. Čista logika.
import { addDays, type CalEvent, dayKey, hhmm, type Task } from './brief.ts';
import { type Special } from './dates.ts';
import type { Journal } from './dnevnik.ts';
import type { History } from './istorija.ts';
import type { Habit } from './navike.ts';
import { plain } from './assistant.ts';
import type { Bill } from './racuni.ts';
import { occurs, repeating } from './repeat.ts';
import { type School, type Shifts, lessonsOn, shiftOn } from './smene.ts';
import type { Spend } from './troskovi.ts';

export type Look = 'obaveze' | 'troskovi' | 'navike' | 'dnevnik';
export const LOOKS: Record<Look, string> = { obaveze: 'Obaveze', troskovi: 'Troškovi', navike: 'Navike', dnevnik: 'Raspoloženje' };
export type Sources = { stored: Task[]; history: History; events: CalEvent[]; dates: Special[]; bills: Bill[]; shifts: Shifts; school: School; spends: Spend[]; habits: Habit[]; journal: Journal };
/** Nedelje od ponedeljka, uz praznine za dane drugih meseci. */
export function cellsOf(y: number, m: number): (string | null)[] { const n = new Date(y, m + 1, 0).getDate(), lead = (new Date(y, m, 1).getDay() + 6) % 7, l: (string | null)[] = [...Array<null>(lead).fill(null), ...Array.from({ length: n }, (_, i) => dayKey(new Date(y, m, i + 1)))]; while (l.length % 7) l.push(null); return l; }
export type Item = { id: string; kind: 'obaveza' | 'dogadjaj' | 'datum' | 'racun' | 'smena' | 'cas' | 'uradjeno'; title: string; time?: string; task?: Task };
const ORDER: Item['kind'][] = ['datum', 'racun', 'smena', 'cas', 'dogadjaj', 'obaveza', 'uradjeno'];
/** Sve za jedan dan. Prošli dani pokazuju ono što je tada urađeno, a budući ono što je zakazano. */
export function itemsOn(v: Sources, key: string, today: string): Item[] {
  const out: Item[] = [], year = +key.slice(0, 4), from = new Date(`${key}T00:00:00`), a = from.getTime(), b = addDays(from, 1).getTime();
  for (const d of v.dates) if (d.md === key.slice(5) && (d.yearly || !d.year || d.year === year)) out.push({ id: `d${d.id}`, kind: 'datum', title: d.title });
  for (const q of v.bills) if (q.due === key) out.push({ id: `r${q.id}`, kind: 'racun', title: q.title });
  const s = shiftOn(v.shifts, key); if (s) out.push({ id: `s${key}`, kind: 'smena', title: s.name, time: s.from });
  for (const l of lessonsOn(v.school, key)) out.push({ id: `c${l.id}`, kind: 'cas', title: l.title, time: l.from });
  for (const e of v.events) if (e.start < b && e.end > a) out.push({ id: `e${e.id}`, kind: 'dogadjaj', title: e.title, ...(!e.allDay && e.start >= a && { time: hhmm(e.start) }) });
  const gone = key < today ? v.history[key]?.d ?? [] : []; gone.forEach((d, i) => out.push({ id: `u${i}${d.id}`, kind: 'uradjeno', title: d.t }));
  for (const t of v.stored) { const on = repeating(t) ? key >= today && occurs(t, key) : t.date === key && (key >= today || !t.done); if (on) out.push({ id: t.id, kind: 'obaveza', title: t.title, time: t.time, task: repeating(t) ? { ...t, id: `${t.id}@${key}`, date: key, done: !!t.doneOn?.includes(key) } : t }); }
  return out.sort((p, q) => (p.time ?? '').localeCompare(q.time ?? '') || ORDER.indexOf(p.kind) - ORDER.indexOf(q.kind));
}
/** Koliko je dan jak, od 0 do 1, i broj koji stoji ispod datuma. */
export function heat(v: Sources, look: Exclude<Look, 'obaveze'>, days: string[], cur: string): Record<string, { part: number; n: number }> {
  const n = (k: string) => (look === 'troskovi' ? v.spends.filter(s => s.date === k && s.cur === cur).reduce((a, s) => a + s.amount, 0) : look === 'navike' ? v.habits.filter(h => h.days.includes(k)).length : v.journal[k]?.m ?? 0);
  const all = days.map(k => [k, n(k)] as const), top = look === 'dnevnik' ? 5 : look === 'navike' ? Math.max(1, v.habits.length) : Math.max(1, ...all.map(q => q[1]));
  return Object.fromEntries(all.filter(q => q[1] > 0).map(([k, q]) => [k, { n: q, part: q / top }]));
}
/** „9.500” u kućicu ne staje, pa piše „9,5k”. */
export const brief = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1).replace('.', ',').replace(',0', '')}M` : n >= 1000 ? `${(n / 1000).toFixed(n < 1e4 ? 1 : 0).replace('.', ',').replace(',0', '')}k` : `${Math.round(n)}`);
/** Dan kao poruka za slanje. */
export const asText = (title: string, items: Item[]) => [title, ...items.map(i => `${i.kind === 'uradjeno' || i.task?.done ? '✓' : '•'} ${i.time ? `${i.time} ` : ''}${i.title}`)].join('\n');

export type DoneDay = { key: string; list: { id: string; t: string; h: number }[] };
/** Urađeno, od najnovijeg dana. Pretraga traži svaku reč. */
export function doneDays(h: History, q = ''): DoneDay[] { const w = plain(q).split(/\s+/).filter(Boolean); return Object.keys(h).sort().reverse().flatMap(key => { const list = (h[key]?.d ?? []).filter(d => w.every(p => plain(d.t).includes(p))).slice().sort((a, b) => b.h - a.h); return list.length ? [{ key, list }] : []; }); }
/** Ono što se najčešće završava, bar tri puta. */
export function often(h: History): { t: string; n: number }[] { const by = new Map<string, { t: string; n: number }>(); for (const r of Object.values(h)) for (const d of r.d ?? []) { const k = plain(d.t); by.set(k, { t: d.t, n: (by.get(k)?.n ?? 0) + 1 }); } return [...by.values()].filter(q => q.n > 2).sort((a, b) => b.n - a.n).slice(0, 5); }
