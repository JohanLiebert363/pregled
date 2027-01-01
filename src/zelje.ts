// Lista želja: kupovina sačeka 30 dana, pa se vidi da li je stvarno potrebna. Čista logika.
import { atTime, dayKey } from './brief.ts';
import { type Currency, CURRENCIES, readAmount, takeMoney } from './racuni.ts';

export type Wish = { id: string; title: string; sum?: number; cur?: Currency; from: string; wait: number; /** Odluka i dan kad je doneta. */ end?: { how: 'kupljeno' | 'ne'; d: string } };
export type Wishes = { list: Wish[]; wait: number };
export const ZELJE = 'zelje', WAITS = [7, 14, 30, 60], NO_WISHES: Wishes = { list: [], wait: 30 };
export function parseWish(text: string, cur: Currency): Pick<Wish, 'title' | 'sum' | 'cur'> | null {
  const paid = takeMoney(text, cur), bare = paid ? null : text.match(/^(.*\D)\s+(\d[\d.,]*)\s*$/), sum = paid?.amount ?? (bare ? readAmount(bare[2]) : undefined), title = (paid ? paid.rest : bare && sum ? bare[1] : text).replace(/\s+/g, ' ').replace(/[\s,-]+$/, '').trim().slice(0, 80);
  return title ? { title: title[0].toUpperCase() + title.slice(1), ...(sum && { sum, cur: paid?.cur ?? cur }) } : null;
}
export const addWish = (v: Wishes, w: Pick<Wish, 'title' | 'sum' | 'cur'>, now: Date): Wishes => ({ ...v, list: [...v.list, { ...w, id: `${now.getTime()}`, from: dayKey(now), wait: v.wait }].slice(-300) });
/** Koliko dana još čeka. Nula ili manje: vreme je za odluku. */
export const leftFor = (w: Wish, now: Date) => w.wait - Math.round((atTime(dayKey(now), '12:00') - atTime(w.from, '12:00')) / 864e5);
export const decide = (v: Wishes, id: string, how: 'kupljeno' | 'ne', now: Date): Wishes => ({ ...v, list: v.list.map(w => (w.id === id ? { ...w, end: { how, d: dayKey(now) } } : w)) });
export const open = (v: Wishes, now: Date) => v.list.filter(w => !w.end).map(w => ({ w, left: leftFor(w, now) })).sort((a, b) => a.left - b.left);
/** Šta nije potrošeno, po valuti, jer je želja prošla. */
export const kept = (v: Wishes) => CURRENCIES.map(cur => ({ cur, n: v.list.filter(w => w.end?.how === 'ne' && w.cur === cur).reduce((a, w) => a + (w.sum ?? 0), 0) })).filter(q => q.n > 0);
