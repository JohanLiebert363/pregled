// Dokumenta: samo naziv i dan kad ističu. Brojevi se namerno ne traže, da nema šta da se ukrade. Čista logika, samo na telefonu.
import { atTime, dayKey } from './brief.ts';

export type Paper = { id: string; title: string; /** Poslednji dan važenja. */ until: string; /** Gde stoji, čiji je. */ note?: string };
export type Papers = { list: Paper[] };
export const DOKUMENTA = 'dokumenta', NO_PAPERS: Papers = { list: [] };
/** Koliko dana ranije stiže podsetnik. Nov pasoš ume da se čeka. */
export const WARN = [60, 14, 2] as const;
export const USUAL = ['Lična karta', 'Pasoš', 'Vozačka dozvola', 'Saobraćajna dozvola', 'Zdravstvena kartica', 'Bankovna kartica', 'Viza', 'Boravak'] as const;
export const daysTo = (p: Pick<Paper, 'until'>, now: Date) => Math.round((atTime(p.until, '12:00') - atTime(dayKey(now), '12:00')) / 864e5);
/** Šta prvo ističe, a istekla su na vrhu, jer njih treba rešiti. */
export const byUntil = (v: Papers) => [...v.list].sort((a, b) => a.until.localeCompare(b.until));
export const savePaper = (v: Papers, p: Paper): Papers => ({ list: v.list.some(q => q.id === p.id) ? v.list.map(q => (q.id === p.id ? p : q)) : [...v.list, p].slice(-100) });
/** Mnoge države traže da pasoš važi još šest meseci posle puta. */
export const tooShort = (until: string, now: Date) => { const d = daysTo({ until }, now); return d >= 0 && d < 183; };
