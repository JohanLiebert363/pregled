// Disanje: krug koji vodi udah i izdah. Čista logika.
import { dayKey } from './brief.ts';

/** Udah, zadrži, izdah, zadrži, u sekundama. */
export const PACES = { mirno: [4, 0, 6, 0], kvadrat: [4, 4, 4, 4], san: [4, 7, 8, 0] } as const;
export type Pace = keyof typeof PACES;
export const PACE_NAMES: Record<Pace, [string, string]> = { mirno: ['Smiri se', 'Udah 4, izdah 6'], kvadrat: ['Kvadrat', 'Četiri puta po 4'], san: ['Pred san', 'Udah 4, zadrži 7, izdah 8'] };
export const STEPS = ['Udahni', 'Zadrži', 'Izdahni', 'Zadrži'];
export type Breaths = { pace: Pace; min: number; days: Record<string, number> };
export const DISANJE = 'disanje', NO_BREATHS: Breaths = { pace: 'mirno', min: 2, days: {} }, MINUTES = [1, 2, 3, 5];
export const roundOf = (p: Pace) => PACES[p].reduce<number>((a, b) => a + b, 0);
/** Koraci koji traju, redom. */
export const stepsOf = (p: Pace) => PACES[p].flatMap((sec, i) => (sec ? [{ i, sec }] : []));
/** Gde smo posle `ms`: koji korak, koliko sekundi je ostalo i koliki je krug na kraju koraka. */
export function at(p: Pace, ms: number): { step: number; left: number; big: boolean } { let s = (ms / 1000) % roundOf(p); for (const { i, sec } of stepsOf(p)) { if (s < sec) return { step: i, left: Math.ceil(sec - s), big: i < 2 }; s -= sec; } return { step: 0, left: PACES[p][0], big: true }; }
/** Ceo broj krugova, da se ne prekine usred udaha. */
export const lengthOf = (p: Pace, min: number) => Math.round((min * 60) / roundOf(p)) * roundOf(p) * 1000;
/** Broji se samo ako je bar pola minuta. */
export const keep = (v: Breaths, ms: number, now: Date): Breaths => { if (ms < 30e3) return v; const k = dayKey(now), old = dayKey(new Date(now.getTime() - 60 * 864e5)); return { ...v, days: Object.fromEntries([...Object.entries(v.days).filter(([d]) => d > old && d !== k), [k, (v.days[k] ?? 0) + Math.round(ms / 1000)]]) }; };
