// Pismo sebi: piše se danas, a otvara se tek izabranog dana. Čista logika, samo na telefonu.
import { atTime, dayKey } from './brief.ts';

export type Letter = { id: string; text: string; from: string; /** Dan kad sme da se otvori. */ open: string; read?: boolean };
export type Letters = { list: Letter[] };
export const PISMO = 'pismo', NO_LETTERS: Letters = { list: [] }, LATER: [number, string][] = [[1, 'Za mesec dana'], [3, 'Za tri meseca'], [6, 'Za pola godine'], [12, 'Za godinu dana']];
/** Isti dan u mesecu, a kad ga nema, poslednji. */
export const monthsOn = (now: Date, n: number) => { const last = new Date(now.getFullYear(), now.getMonth() + n + 1, 0).getDate(); return dayKey(new Date(now.getFullYear(), now.getMonth() + n, Math.min(now.getDate(), last))); };
export const daysTo = (l: Letter, now: Date) => Math.round((atTime(l.open, '12:00') - atTime(dayKey(now), '12:00')) / 864e5);
export const ready = (v: Letters, now: Date) => v.list.filter(l => !l.read && l.open <= dayKey(now));
export const sealed = (v: Letters, now: Date) => v.list.filter(l => l.open > dayKey(now)).sort((a, b) => (a.open < b.open ? -1 : 1));
export const opened = (v: Letters, now: Date) => v.list.filter(l => l.read && l.open <= dayKey(now)).sort((a, b) => (a.open < b.open ? 1 : -1));
