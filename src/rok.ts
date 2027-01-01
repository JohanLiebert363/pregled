// Krajnji rok obaveze: dan do kog mora, odvojen od dana kad se radi. Čista logika.
import { addDays, atTime, dayKey, type Task } from './brief.ts';
import { dayMonth } from './dates.ts';
import { plural, tr } from './i18n.ts';
import { repeating } from './repeat.ts';

/** Koliko je dana do roka. Obaveze koje se ponavljaju i završene nemaju rok. */
export function toRok(t: Pick<Task, 'rok' | 'done' | 'every' | 'rep'>, now: Date): number | null { return t.rok && !t.done && !repeating(t) ? Math.round((atTime(t.rok, '12:00') - atTime(dayKey(now), '12:00')) / 864e5) : null; }
export function rokText(rok: string, n: number): string { return n < 0 ? tr`rok je prošao pre ${plural(-n, 'dan', 'dana', 'dana')}` : n === 0 ? tr('rok je danas') : n === 1 ? tr('rok je sutra') : n <= 14 ? tr`rok je za ${plural(n, 'dan', 'dana', 'dana')}` : tr`rok je ${dayMonth(rok)}`; }
/** Obaveze kojima se rok bliži, a na redu su tek kasnije, ili im je rok pre dana kad su zakazane. */
export const closing = (tasks: Task[], now: Date, days = 3) => { const today = dayKey(now), seen = new Set<string>(); return tasks.flatMap(t => { const n = toRok(t, now); if (n === null || n > days || t.date <= today || seen.has(t.id)) return []; seen.add(t.id); return [{ t, n }]; }).sort((a, b) => a.n - b.n); };
/** Dan ranije uveče i ujutru na dan roka. */
export function rokPings(tasks: Task[], now: Date): { at: number; title: string; body: string; url: string }[] {
  return tasks.flatMap(t => { if (toRok(t, now) === null) return []; const eve = atTime(dayKey(addDays(new Date(atTime(t.rok!, '12:00')), -1)), '18:00'), morning = atTime(t.rok!, '08:30'); return [[eve, tr('Sutra je krajnji rok.')], [morning, tr('Danas je krajnji rok.')]].filter(([at]) => +at > now.getTime() && +at - now.getTime() < 40 * 864e5).map(([at, body]) => ({ at: +at, title: t.title, body: body as string, url: 'pregled://obaveze' })); });
}
const CUT = /^(.*?\S)[\s,]+(?:(?:sa?\s+)?(?:krajnj(?:i|im)\s+)?rok(?:om)?(?:\s+je)?(?:\s+do)?|najkasnije(?:\s+do)?|deadline(?:\s+(?:is|on))?|due(?:\s+(?:by|on))?|frist(?:\s+(?:ist|bis|am))?|spätestens(?:\s+(?:bis|am))?|határidő|legkésőbb)\s*:?\s+(\S.*)$/iu;
/** „Seminarski u sredu rok 15. januar” → ostatak i tekst roka. */
export const cutRok = (s: string): { rest: string; rok: string } | null => { const m = s.trim().match(CUT); return m && { rest: m[1], rok: DAYS.reduce((a, [re, d]) => a.replace(re, d), /\d\.$/.test(m[2]) ? m[2] : m[2].replace(/[.!]+$/, '')) }; };
/** „Do petka” je dan petak. */
const DAYS: [RegExp, string][] = [[/^ponedeljka/i, 'ponedeljak'], [/^utorka/i, 'utorak'], [/^srede/i, 'sredu'], [/^([čc])etvrtka/i, '$1etvrtak'], [/^petka/i, 'petak'], [/^subote/i, 'subotu'], [/^nedelje/i, 'nedelju']];
