// Dnevnik: jedan dodir za to kakav je bio dan, uz rečenicu ako korisnik hoće. Ostaje na telefonu i AI ga ne vidi.
import { addDays, dayKey, weekdayName } from './brief.ts';
import type { Focus } from './fokus';
import { lang, low, tr } from './i18n.ts';
import type { History } from './istorija';
import type { Habit } from './navike';

export type Mood = 1 | 2 | 3 | 4 | 5;
export type Entry = { m: Mood; t?: string };
export type Journal = Record<string, Entry>;
export const JOURNAL = 'dnevnik', NOTE = 500;
export const MOODS: [Mood, string, string][] = [[1, '😣', 'Loš'], [2, '😕', 'Slab'], [3, '😐', 'Onako'], [4, '🙂', 'Dobar'], [5, '😄', 'Odličan']];
/** Jedno pitanje dnevno, za onoga ko ne zna odakle da počne. */
export const QUESTIONS = ['Šta te je danas nasmejalo?', 'Za šta ti je danas drago?', 'Šta je danas bilo teže nego što je trebalo?', 'Ko je danas kome pomogao?', 'Šta bi sutra drugačije?', 'Koji trenutak vredi ponoviti?', 'Šta te je danas umorilo?', 'Šta je danas bilo novo?', 'Gde je danas trebalo hrabrosti?', 'Ko ti danas nedostaje?', 'Šta je danas prošlo bolje od očekivanog?', 'Šta možeš da ostaviš za sutra bez griže savesti?', 'Kakav je bio najbolji zalogaj danas?', 'Šta je danas bilo samo za tebe?', 'Koja misao ti se danas vraćala?'];
export const asks = (key: string): string => QUESTIONS[Math.round(Date.parse(`${key}T00:00:00Z`) / 864e5) % QUESTIONS.length];
const KEEP = 1100;
/** Upis za dan. Prazna beleška se ne čuva. */
export function write(j: Journal, key: string, p: Partial<Entry>): Journal {
  const m = p.m ?? j[key]?.m; if (!m) return j;
  const t = (p.t ?? j[key]?.t ?? '').slice(0, NOTE), next = { ...j, [key]: { m, ...(t.trim() ? { t } : {}) } }, keys = Object.keys(next);
  return keys.length > KEEP ? Object.fromEntries(keys.sort().slice(-KEEP).map(k => [k, next[k]])) : next;
}
export const erase = (j: Journal, key: string): Journal => Object.fromEntries(Object.entries(j).filter(([k]) => k !== key));
/** Mesec po nedeljama od ponedeljka. `null` je prazno mesto pre prvog i posle poslednjeg dana. */
export function grid(now: Date, ago: number): { y: number; m: number; weeks: (string | null)[][] } {
  const a = new Date(now.getFullYear(), now.getMonth() - ago, 1), n = new Date(a.getFullYear(), a.getMonth() + 1, 0).getDate();
  const cells: (string | null)[] = [...Array<null>((a.getDay() + 6) % 7).fill(null), ...Array.from({ length: n }, (_, i) => dayKey(new Date(a.getFullYear(), a.getMonth(), i + 1)))]; while (cells.length % 7) cells.push(null);
  return { y: a.getFullYear(), m: a.getMonth(), weeks: Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7)) };
}
/** Godina za prikaz: 31 red, a u njemu 12 meseci. `null` je dan koji ne postoji, na primer 30. februar. */
export const yearGrid = (y: number): (string | null)[][] => Array.from({ length: 31 }, (_, d) => Array.from({ length: 12 }, (_, m) => (d < new Date(y, m + 1, 0).getDate() ? dayKey(new Date(y, m, d + 1)) : null)));
export const inYear = (j: Journal, y: number): string[] => Object.keys(j).filter(k => k.startsWith(`${y}-`));
const mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length;
export const average = (j: Journal, keys: string[]): number | null => { const l = keys.flatMap(k => (j[k] ? [j[k].m] : [])); return l.length ? Math.round(mean(l) * 10) / 10 : null; };
/** Dana zaredom, a današnji još može da se upiše. */
export function row(j: Journal, now: Date): number { let i = j[dayKey(now)] ? 0 : 1, n = 0; while (j[dayKey(addDays(now, -i))]) { n++; i++; } return n; }

/** Koliko dana treba sa obe strane da poređenje nešto znači, i kolika razlika. */
const SIDE = 4, GAP = 0.5, WINDOW = 90, FOCUSED = 25;
export type Finding = { text: string; diff: number };
/** Šta ide uz bolje dane. To je poređenje, a ne dokaz da jedno izaziva drugo, i tako je i napisano. */
export function findings(j: Journal, h: History, habits: Habit[], focus: Focus, now: Date): Finding[] {
  const from = dayKey(addDays(now, -WINDOW)), days = Object.keys(j).filter(k => k >= from), out: Finding[] = [];
  const split = (test: (k: string) => boolean, good: string, bad?: string) => {
    const yes = days.filter(test), no = days.filter(k => !test(k)); if (yes.length < SIDE || no.length < SIDE) return;
    const diff = mean(yes.map(k => j[k].m)) - mean(no.map(k => j[k].m)); if (diff >= GAP) out.push({ text: good, diff }); else if (bad && -diff >= GAP) out.push({ text: bad, diff });
  };
  for (const q of habits) { const first = q.days[0]; if (!first) continue; const on = new Set(q.days); split(k => on.has(k), tr`Bolji su ti dani kad je tu: ${low(q.title)}.`); }
  split(k => (h[k]?.d.length ?? 0) >= 3, tr('Bolji su ti dani kad završiš bar tri obaveze.'), tr('Bolji su ti dani sa manje obaveza.'));
  split(k => (focus.days[k] ?? 0) >= FOCUSED, tr('Bolji su ti dani kad imaš vreme za fokus.'));
  split(k => [0, 6].includes(new Date(`${k}T12:00:00`).getDay()), tr('Vikend ti je bolji od radnih dana.'), tr('Radni dani su ti bolji od vikenda.'));
  const by = Array.from({ length: 7 }, (_, d) => ({ d, l: days.filter(k => new Date(`${k}T12:00:00`).getDay() === d).map(k => j[k].m) })).filter(q => q.l.length >= 3).map(q => ({ d: q.d, v: mean(q.l) })).sort((a, b) => b.v - a.v);
  if (by.length >= 4 && by[0].v - mean(by.map(q => q.v)) >= GAP) out.push({ text: tr`Najbolji dan u nedelji ti je ${lang() === 'en' ? weekdayName(by[0].d) : low(weekdayName(by[0].d))}.`, diff: by[0].v - mean(by.map(q => q.v)) });
  return out.sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff)).slice(0, 4);
}
/** Koliko još dana treba da bi poređenje imalo smisla. */
export const needed = (j: Journal, now: Date) => Math.max(0, 14 - Object.keys(j).filter(k => k >= dayKey(addDays(now, -WINDOW))).length);
