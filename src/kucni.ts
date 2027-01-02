// Kućni poslovi: svaki ima sobu, koliko često se radi i koliko traje. Soba je čista onoliko koliko je skoro sređena. Samo na telefonu.
import { addDays, atTime, dayKey } from './brief.ts';

export type Effort = 1 | 2 | 3;
export const MINUTES: Record<Effort, number> = { 1: 5, 2: 15, 3: 30 };
export type Chore = { id: string; title: string; room: string; /** Na koliko dana. */ every: number; size: Effort; log: { d: string; w?: string }[] };
export type Home = { list: Chore[]; /** Ko živi u kući. Kad ih je dvoje ili više, poslovi idu u krug. */ people: string[] };
export const KUCNI = 'kucni', NO_HOME: Home = { list: [], people: [] }, MOST = 150, OFTEN = [1, 2, 3, 7, 14, 30, 90] as const;
/** Predlozi po sobama: naziv, na koliko dana, koliko traje. */
export const ROOMS: [string, [string, number, Effort][]][] = [
  ['Kuhinja', [['Pranje sudova', 1, 2], ['Brisanje šporeta', 3, 1], ['Iznošenje smeća', 2, 1], ['Čišćenje frižidera', 30, 3], ['Pranje poda', 7, 2]]],
  ['Kupatilo', [['Čišćenje lavaboa', 3, 1], ['Pranje WC šolje', 7, 1], ['Čišćenje tuša', 14, 2], ['Nov peškir', 3, 1], ['Pranje veša', 3, 2]]],
  ['Dnevna soba', [['Usisavanje', 7, 2], ['Brisanje prašine', 7, 2], ['Pranje prozora', 90, 3]]],
  ['Spavaća soba', [['Nova posteljina', 14, 2], ['Usisavanje', 7, 2], ['Sređivanje ormara', 90, 3]]],
  ['Biljke', [['Zalivanje', 7, 1], ['Đubrenje', 30, 1], ['Presađivanje', 90, 3]]],
  ['Ljubimci', [['Čišćenje posude za hranu', 7, 1], ['Čišćenje posipa', 2, 1], ['Kupanje', 30, 3]]],
];
const gap = (a: string, b: string) => Math.round((atTime(b, '12:00') - atTime(a, '12:00')) / 864e5);
/** Dana do roka. Ono što još nije rađeno je na redu danas. */
export function left(c: Chore, now: Date): number { const last = c.log.at(-1)?.d; return last ? c.every - gap(last, dayKey(now)) : 0; }
/** 1 je tek sređeno, 0 je vreme da se uradi. */
export const fresh = (c: Chore, now: Date) => (c.log.length ? Math.max(0, Math.min(1, left(c, now) / c.every)) : 0);
/** Duži posao više znači za utisak o sobi. */
export const tidy = (l: Chore[], now: Date) => { const w = l.reduce((a, c) => a + c.size, 0); return w ? l.reduce((a, c) => a + fresh(c, now) * c.size, 0) / w : 1; };
export const rooms = (v: Home, now: Date) => [...new Set(v.list.map(c => c.room))].map(room => { const list = v.list.filter(c => c.room === room).sort((a, b) => left(a, now) - left(b, now)); return { room, list, part: tidy(list, now) }; }).sort((a, b) => a.part - b.part);
/** Prvo ono što najviše kasni u odnosu na svoj razmak: dan zakašnjenja na sudovima je gori nego na prozorima. */
export const due = (v: Home, now: Date) => v.list.filter(c => left(c, now) <= 0).sort((a, b) => left(a, now) / a.every - left(b, now) / b.every);
/** Ko je na redu: onaj posle poslednjeg. Ko se odselio, preskače se. */
export function turn(c: Chore, people: string[]): string | undefined { if (people.length < 2) return people[0]; const last = c.log.at(-1)?.w, at = last ? people.indexOf(last) : -1; return people[(at + 1) % people.length]; }
/** Poslovi koji staju u toliko minuta, najhitniji prvo. */
export function fit(v: Home, minutes: number, now: Date): Chore[] { let room = minutes; return due(v, now).filter(c => { const ok = MINUTES[c.size] <= room; if (ok) room -= MINUTES[c.size]; return ok; }); }
export const done = (v: Home, id: string, now: Date, w?: string): Home => { const d = dayKey(now); return { ...v, list: v.list.map(c => (c.id !== id ? c : { ...c, log: [...c.log.filter(q => q.d !== d), { d, ...(w && { w }) }].slice(-60) })) }; };
export const save = (v: Home, c: Chore): Home => ({ ...v, list: v.list.some(q => q.id === c.id) ? v.list.map(q => (q.id === c.id ? c : q)) : [...v.list, c].slice(0, MOST) });
/** Minuti po osobi za poslednjih 7 dana. */
export function week(v: Home, now: Date): { w: string; min: number }[] { const from = dayKey(addDays(now, -6)); return v.people.map(w => ({ w, min: v.list.reduce((a, c) => a + c.log.filter(q => q.w === w && q.d >= from).length * MINUTES[c.size], 0) })); }
export const setPeople = (v: Home, text: string): Home => ({ ...v, people: [...new Set(text.split(/[,;]|\s+i\s+/).map(p => p.trim().slice(0, 24)).filter(Boolean))].slice(0, 8) });
