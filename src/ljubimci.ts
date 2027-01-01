// Ljubimci: vakcina, zaštita, težina. Čista logika, samo na telefonu.
import { addDays, atTime, dayKey } from './brief.ts';

/** Na koliko dana, ako veterinar ne kaže drugačije. */
export const CARE = { vakcina: ['Vakcina', 365], buve: ['Protiv buva i krpelja', 30], gliste: ['Protiv glista', 90], veterinar: ['Pregled kod veterinara', 365], nokti: ['Nokti', 30], kupanje: ['Kupanje', 60] } as const;
export type Care = keyof typeof CARE;
export type Job = { /** Poslednji put. */ last: string; every: number };
export type Pet = { id: string; name: string; kind: 'pas' | 'macka' | 'drugo'; care: Partial<Record<Care, Job>>; kg: { d: string; v: number }[] };
export type Pets = { list: Pet[] };
export const LJUBIMCI = 'ljubimci', NO_PETS: Pets = { list: [] }, EVERY = [7, 14, 30, 60, 90, 180, 365];
export const nextCare = (j: Job) => dayKey(addDays(new Date(atTime(j.last, '12:00')), j.every));
export const leftTo = (j: Job, now: Date) => Math.round((atTime(nextCare(j), '12:00') - atTime(dayKey(now), '12:00')) / 864e5);
/** Sve što dolazi, prvo ono što kasni. */
export const upcoming = (v: Pets, now: Date) => v.list.flatMap(p => (Object.keys(p.care) as Care[]).filter(k => CARE[k]).map(k => ({ p, k, left: leftTo(p.care[k]!, now), day: nextCare(p.care[k]!) }))).sort((a, b) => a.left - b.left);
export const upPet = (v: Pets, id: string, f: (p: Pet) => Pet): Pets => ({ list: v.list.map(p => (p.id === id ? f(p) : p)) });
export const did = (v: Pets, id: string, k: Care, day: string): Pets => upPet(v, id, p => ({ ...p, care: { ...p.care, [k]: { last: day, every: p.care[k]?.every ?? CARE[k][1] } } }));
export const weigh = (v: Pets, id: string, d: string, kg: number): Pets => upPet(v, id, p => ({ ...p, kg: [...p.kg.filter(q => q.d !== d), { d, v: kg }].sort((a, b) => a.d.localeCompare(b.d)).slice(-200) }));
export const readKg = (s: string): number | null => { const m = s.trim().match(/^(\d{1,3}(?:[.,]\d{1,2})?)\s*(kg)?$/i), n = m ? Number(m[1].replace(',', '.')) : 0; return n > 0 && n <= 200 ? n : null; };
