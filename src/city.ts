// Drugi gradovi: prognoza se prikazuje po satu tog grada, ne po satu telefona.
import type { Weather } from './brief.ts';
import type { Place } from './data';
export const placeKey = (p: Place) => `${p.lat},${p.lon}`;

/** Pomera sva vremena tako da ih telefon ispiše kao mesno vreme grada. */
export function cityTime(w: Weather, now: Date, phone = -now.getTimezoneOffset() * 60): { w: Weather; now: Date; differs: boolean } {
  const by = ((w.offset ?? phone) - phone) * 1000;
  if (!by) return { w, now, differs: false };
  return { differs: true, now: new Date(now.getTime() + by), w: { ...w, days: w.days.map(d => ({ ...d, sunrise: d.sunrise + by, sunset: d.sunset + by, hours: d.hours.map(h => ({ ...h, t: h.t + by })) })) } };
}
/** Novo glavno mesto. Staro ostaje među sačuvanima. */
export const makeMain = (p: Place, main: Place, saved: Place[]) => ({ place: p, places: [main, ...saved].filter((q, i, a) => placeKey(q) !== placeKey(p) && a.findIndex(z => placeKey(z) === placeKey(q)) === i) });
