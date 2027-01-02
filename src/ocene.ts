// Ocene i ispiti: prosek, šta treba za željeni prosek i dani za učenje. Čista logika, samo na telefonu.
import { addDays, atTime, dayKey } from './brief.ts';

export type Mark = { id: string; n: number; /** Koliko vredi, inače 1. */ w?: number; d: string };
export type Subject = { id: string; title: string; marks: Mark[]; /** Željeni prosek. */ goal?: number; /** Dan ispita ili kontrolnog. */ exam?: string };
export type Scale = 'pet' | 'deset' | 'sest';
export type Grades = { list: Subject[]; scale: Scale };
export const OCENE = 'ocene', NO_GRADES: Grades = { list: [], scale: 'pet' };
/** Od najbolje do najslabije. U skali do šest jedinica je najbolja. */
export const SCALES: Record<Scale, { all: number[]; name: string }> = { pet: { all: [5, 4, 3, 2, 1], name: 'Od 1 do 5' }, deset: { all: [10, 9, 8, 7, 6, 5], name: 'Od 5 do 10' }, sest: { all: [1, 2, 3, 4, 5, 6], name: 'Od 6 do 1' } };
export const average = (marks: Pick<Mark, 'n' | 'w'>[]) => { const w = marks.reduce((a, m) => a + (m.w ?? 1), 0); return w ? marks.reduce((a, m) => a + m.n * (m.w ?? 1), 0) / w : null; };
/** Prosek svih predmeta, gde svaki vredi isto. */
export const overall = (v: Grades) => average(v.list.flatMap(s => { const n = average(s.marks); return n === null ? [] : [{ n }]; }));
/** Koliko najboljih ocena zaredom još treba do cilja. 0 znači da je cilj dostignut, null da ni dvadeset nije dovoljno. */
export function needed(s: Subject, scale: Scale): number | null {
  if (!s.goal) return null; const best = SCALES[scale].all[0], up = best > SCALES[scale].all.at(-1)!, ok = (a: number | null) => a !== null && (up ? a >= s.goal! - 1e-9 : a <= s.goal! + 1e-9), marks: Pick<Mark, 'n' | 'w'>[] = [...s.marks];
  for (let i = 0; i <= 20; i++) { if (ok(average(marks))) return i; marks.push({ n: best }); } return null;
}
/** Prosek ako sledeća ocena bude ova. */
export const withNext = (s: Subject, n: number) => average([...s.marks, { n }])!;
export const toExam = (s: Subject, now: Date) => (s.exam ? Math.round((atTime(s.exam, '12:00') - atTime(dayKey(now), '12:00')) / 864e5) : null);
/** Dani za učenje: što je ispit bliže, to češće. */
export const studyDays = (exam: string, now: Date) => { const end = new Date(atTime(exam, '12:00')), today = dayKey(now); return [21, 14, 10, 7, 5, 3, 2, 1].map(n => dayKey(addDays(end, -n))).filter(k => k >= today); };
export const say = (n: number) => n.toFixed(2).replace('.', ',');
/** Ocene sa druge skale ne mogu da se računaju zajedno, pa skala sme da se menja samo dok ih nema. */
export const setScale = (v: Grades, scale: Scale): Grades => (v.list.some(s => s.marks.length) ? v : { list: v.list.map(({ goal: _, ...s }) => s), scale });
export const change = (v: Grades, id: string, f: (s: Subject) => Subject): Grades => ({ ...v, list: v.list.map(s => (s.id === id ? f(s) : s)) });
