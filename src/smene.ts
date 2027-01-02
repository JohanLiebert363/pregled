// Smene i časovi: obrazac koji se vrti, zamene po danu i školski raspored. Daju događaje kao kalendar. Čista logika.
import { addDays, atTime, type CalEvent, dayKey } from './brief.ts';
import { plain } from './assistant.ts';

export type Shift = { id: string; name: string; from: string; to: string; color: string };
/** Prazan naziv u nizu je slobodan dan. `swap` su izuzeci: zamena, godišnji, bolovanje. */
export type Shifts = { list: Shift[]; cycle: string[]; start: string; swap: Record<string, string>; show: boolean };
export const SMENE = 'smene', NO_SHIFTS: Shifts = { list: [], cycle: [], start: '', swap: {}, show: true };
const noon = (k: string) => atTime(k, '12:00'), gap = (a: string, b: string) => Math.round((noon(b) - noon(a)) / 864e5), mod = (a: number, n: number) => ((a % n) + n) % n;
export const shiftOn = (v: Shifts, k: string): Shift | null => { const id = v.swap[k] ?? (v.cycle.length && v.start ? v.cycle[mod(gap(v.start, k), v.cycle.length)] : ''); return v.list.find(s => s.id === id) ?? null; };
/** Trajanje u satima. Noćna prelazi u sutra. */
export const hoursOf = (s: Shift) => { const [a, b] = [s.from, s.to].map(t => +t.slice(0, 2) * 60 + +t.slice(3)); return (b > a ? b - a : b + 1440 - a) / 60; };
export const shiftEvents = (v: Shifts, now: Date, days = 9): CalEvent[] => (!v.show ? [] : Array.from({ length: days + 1 }, (_, i) => dayKey(addDays(now, i - 1))).flatMap(k => { const s = shiftOn(v, k); if (!s) return []; const start = atTime(k, s.from); return [{ id: `s${k}`, title: s.name, start, end: start + hoursOf(s) * 3600e3, allDay: false }]; }));
/** Dodir na dan: sledeća smena po redu, pa slobodno, pa nazad na obrazac. */
export function swapDay(v: Shifts, k: string): Shifts { const { [k]: now, ...rest } = v.swap, base = shiftOn({ ...v, swap: {} }, k)?.id ?? '', order = ['', ...v.list.map(s => s.id)], next = order[(order.indexOf(now ?? base) + 1) % order.length]; return { ...v, swap: next === base ? rest : Object.fromEntries(Object.entries({ ...rest, [k]: next }).sort().slice(-400)) }; }
export function monthSum(v: Shifts, y: number, m: number): { hours: number; free: number; by: { s: Shift; n: number }[] } { const n = new Date(y, m + 1, 0).getDate(), l = Array.from({ length: n }, (_, i) => shiftOn(v, dayKey(new Date(y, m, i + 1)))); return { hours: Math.round(l.reduce((a, s) => a + (s ? hoursOf(s) : 0), 0) * 10) / 10, free: l.filter(s => !s).length, by: v.list.map(s => ({ s, n: l.filter(q => q?.id === s.id).length })).filter(q => q.n) }; }
const P = { id: 'p', name: 'Prva smena', from: '06:00', to: '14:00', color: '#FFC22E' }, D = { id: 'd', name: 'Druga smena', from: '14:00', to: '22:00', color: '#FF9B62' }, T = { id: 't', name: 'Treća smena', from: '22:00', to: '06:00', color: '#8E7BFF' }, DAN = { id: 'a', name: 'Dnevna smena', from: '07:00', to: '19:00', color: '#FFC22E' }, NOC = { id: 'n', name: 'Noćna smena', from: '19:00', to: '07:00', color: '#8E7BFF' }, week = (s: string) => [...Array<string>(5).fill(s), '', ''];
/** Nedeljni obrasci počinju od ponedeljka, a 12/24/12/48 od dana koji korisnik izabere. */
export const PATTERNS: Record<'dve' | 'tri' | 'dvanaest' | 'stalna', { label: string; sub: string; weekly: boolean; list: Shift[]; cycle: string[] }> = {
  dve: { label: 'Dve smene', sub: 'Nedelja prve, nedelja druge', weekly: true, list: [P, D], cycle: [...week('p'), ...week('d')] },
  tri: { label: 'Tri smene', sub: 'Prva, druga, treća, po nedelju', weekly: true, list: [P, D, T], cycle: [...week('p'), ...week('d'), ...week('t')] },
  dvanaest: { label: '12/24/12/48', sub: 'Dan, noć, pa dva slobodna', weekly: false, list: [DAN, NOC], cycle: ['a', 'n', '', ''] },
  stalna: { label: 'Uvek ista', sub: 'Od ponedeljka do petka', weekly: true, list: [{ ...P, name: 'Posao', from: '08:00', to: '16:00' }], cycle: week('p') },
};
export function begin(p: keyof typeof PATTERNS, now: Date, names: (s: string) => string): Shifts { const { weekly, list, cycle } = PATTERNS[p]; return { list: list.map(s => ({ ...s, name: names(s.name) })), cycle, start: dayKey(weekly ? addDays(now, -((now.getDay() + 6) % 7)) : now), swap: {}, show: true }; }
/** Pomera obrazac tako da danas bude baš ta stavka u nizu. */
export const aim = (v: Shifts, index: number, now: Date): Shifts => ({ ...v, start: dayKey(addDays(now, -index)) });

export type Lesson = { id: string; title: string; day: number; from: string; to: string; room?: string; /** Samo svake druge nedelje. */ week?: 0 | 1 };
export type School = { list: Lesson[]; show: boolean; /** Raspust: do ovog dana, uključujući i njega, nema časova. */ off?: string; /** Obrće A i B nedelju. */ flip?: boolean };
export const CASOVI = 'casovi', NO_SCHOOL: School = { list: [], show: true };
const DAYS: [RegExp, number][] = [[/^(?:pon\w*|mon\w*|mo|het\w*)$/, 1], [/^(?:uto\w*|tue\w*|di\w*|kedd\w*)$/, 2], [/^(?:sre\w*|wed\w*|mi\w*|szer\w*)$/, 3], [/^(?:cet\w*|thu\w*|do\w*|csut\w*)$/, 4], [/^(?:pet\w*|fri\w*|fr\w*|pen\w*)$/, 5], [/^(?:sub\w*|sat\w*|sa\w*|szom\w*)$/, 6], [/^(?:ned\w*|sun\w*|so\w*|vas\w*)$/, 0]];
const pad = (n: number) => String(n).padStart(2, '0'), clock = (h: string, m?: string) => (+h < 24 && +(m ?? 0) < 60 ? `${pad(+h)}:${m ?? '00'}` : null), plus = (t: string, n: number) => { const a = Math.min(1439, +t.slice(0, 2) * 60 + +t.slice(3) + n); return `${pad(Math.floor(a / 60))}:${pad(a % 60)}`; };
/** „pon 8:00-8:45 matematika, kabinet 12”. Bez kraja čas traje 45 minuta, a „A” ili „B” na kraju je svaka druga nedelja. */
export function parseLesson(text: string, day?: number): Omit<Lesson, 'id'> | null {
  let t = text.trim(); const first = t.match(/^([\p{L}]+)\.?\s+/u), d = first && DAYS.find(([re]) => re.test(plain(first[1])))?.[1]; if (d !== undefined && d !== null) { t = t.slice(first![0].length); day = d; } if (day === undefined) return null;
  const m = t.match(/^(?:u\s+|od\s+)?(\d{1,2})(?:[:.](\d{2}))?\s*h?(?:\s*(?:-|–|do)\s*(\d{1,2})(?:[:.](\d{2}))?\s*h?)?\s+(.+)$/i); if (!m) return null; const from = clock(m[1], m[2]), to = m[3] ? clock(m[3], m[4]) : from && plus(from, 45); if (!from || !to || to <= from) return null;
  let rest = m[5].trim(); const w = rest.match(/\s\(?([AB])\)?$/); if (w) rest = rest.slice(0, -w[0].length).trim(); const [title, ...room] = rest.split(/\s*,\s*/); if (!title) return null;
  return { title: title[0].toUpperCase() + title.slice(1, 80), day, from, to, ...(room.length && { room: room.join(', ').slice(0, 60) }), ...(w && { week: w[1] === 'A' ? 0 as const : 1 as const }) };
}
/** Nedelja 0 ili 1, brojeno od ponedeljka. */
export const weekNo = (v: School, k: string): 0 | 1 => mod(Math.floor(gap('2024-01-01', k) / 7) + (v.flip ? 1 : 0), 2) as 0 | 1;
export const lessonsOn = (v: School, k: string): Lesson[] => (v.off && k <= v.off ? [] : v.list.filter(l => l.day === new Date(noon(k)).getDay() && (l.week === undefined || l.week === weekNo(v, k))).sort((a, b) => a.from.localeCompare(b.from)));
export const lessonEvents = (v: School, now: Date, days = 9): CalEvent[] => (!v.show ? [] : Array.from({ length: days }, (_, i) => dayKey(addDays(now, i))).flatMap(k => lessonsOn(v, k).map(l => ({ id: `c${l.id}${k}`, title: l.title, start: atTime(k, l.from), end: atTime(k, l.to), allDay: false, ...(l.room && { place: l.room }) }))));
export const workEvents = (s: Shifts, c: School, now: Date): CalEvent[] => [...shiftEvents(s, now), ...lessonEvents(c, now)];
