// Kofein: koliko ga je još u telu kad se legne. Procena po poluraspadu od pet sati, a razlikuje se od osobe do osobe. Ostaje na telefonu.
import { addDays, atTime, dayKey } from './brief.ts';

export type Cup = { t: number; mg: number; k: DrinkId };
export type Coffee = { list: Cup[]; /** Kad se leže, u minutima od ponoći. Preko 1440 je posle ponoći. */ bed: number };
export const KOFEIN = 'kofein', NO_COFFEE: Coffee = { list: [], bed: 23 * 60 }, HALF_LIFE = 5, CALM = 50, MOST_CUPS = 60;
/** Uobičajene količine po porciji, zaokružene. */
export const DRINKS = { kafa: ['Kafa', 95], espreso: ['Espreso', 63], caj: ['Crni čaj', 47], energetsko: ['Energetsko piće', 80], kola: ['Kola', 35] } as const;
export type DrinkId = keyof typeof DRINKS;
export const inBody = (l: Cup[], at: number) => l.filter(c => c.t <= at).reduce((a, c) => a + c.mg * 0.5 ** ((at - c.t) / 36e5 / HALF_LIFE), 0);
export const addCup = (c: Coffee, k: DrinkId, t: number): Coffee => ({ ...c, list: [...c.list.filter(q => q.t > t - 3 * 864e5), { t, mg: DRINKS[k][1], k }].sort((a, b) => a.t - b.t).slice(-MOST_CUPS) });
export const dropCup = (c: Coffee, t: number): Coffee => ({ ...c, list: c.list.filter(q => q.t !== t) });
export const cupsOn = (c: Coffee, now: Date) => c.list.filter(q => dayKey(new Date(q.t)) === dayKey(now));
/** Sledeće leganje. Između ponoći i pet ujutru to je i dalje sinoćnje. */
export const bedAt = (c: Coffee, now: Date) => { const day = now.getHours() < 5 && c.bed >= 1440 ? addDays(now, -1) : now; return atTime(dayKey(day), '00:00') + c.bed * 60e3; };
/** Kriva od 6 ujutru do dva sata posle leganja, na svakih pola sata. */
export function curve(c: Coffee, now: Date): { t: number; mg: number }[] {
  const end = bedAt(c, now), from = atTime(dayKey(new Date(end - 6 * 36e5)), '06:00'); return Array.from({ length: Math.max(2, Math.ceil((end + 2 * 36e5 - from) / 18e5) + 1) }, (_, i) => { const t = from + i * 18e5; return { t, mg: inBody(c.list, t) }; });
}
/** Do kada sme još jedna šolja, a da pri leganju ne bude preko `CALM`. null ako više ne sme. */
export function lastCup(c: Coffee, now: Date, mg: number = DRINKS.kafa[1]): number | null {
  const bed = bedAt(c, now), room = CALM - inBody(c.list, bed); if (room <= 0) return null; const t = mg <= room ? bed : bed - Math.log2(mg / room) * HALF_LIFE * 36e5; return t >= now.getTime() ? t : null;
}
