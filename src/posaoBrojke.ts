// Brojke za firmu: koliko upita postane posao, gde stoji novac, naplata po mesecima i ko je koliko uradio. Čista logika.
import { dayKey } from './brief.ts';
import type { Currency, Lead, Stage } from './posao.ts';
import type { Doc, Job } from './poslovi.ts';

export const PERIODS = [30, 90, 365] as const;
export type Period = (typeof PERIODS)[number];
const DAY = 864e5;
type Data = { leads: Lead[]; jobs: Job[]; docs: Doc[] };
const inside = (iso: string | null, from: number, to: number) => { const t = iso ? Date.parse(iso) : NaN; return t >= from && t < to; };
/** Od zatvorenih upita, koliko procenata je dobijeno. null dok nema zatvorenih. */
function rateIn(leads: Lead[], from: number, to: number) { const done = leads.filter(l => inside(l.zatvoreno, from, to)), won = done.filter(l => l.faza === 'dobijen'), lost = done.filter(l => l.faza === 'izgubljen'), n = won.length + lost.length; return { won: won.length, lost: lost.length, rate: n ? Math.round((won.length / n) * 100) : null, list: won }; }
/** Promena u procentima. null kad nema sa čim da se poredi. */
export const shift = (now: number, was: number): number | null => (was > 0 ? Math.round(((now - was) / was) * 100) : null);
/** Samo iznosi u valuti `cur`, jer se valute ne sabiraju međusobno. */
export function brojke(d: Data, curOf: (firm: string) => Currency, cur: Currency, now: Date, period: Period) {
  const t = now.getTime() + 1, from = t - period * DAY, mine = <T extends { firma_id: string }>(l: T[]) => l.filter(q => curOf(q.firma_id) === cur), leads = mine(d.leads), paid = (a: number, b: number) => mine(d.docs).filter(q => q.vrsta === 'racun' && q.status === 'placen' && inside(q.placeno, a, b)).reduce((n, q) => n + Number(q.iznos), 0);
  const r = rateIn(leads, from, t), before = rateIn(leads, from - period * DAY, from), sum = paid(from, t), fresh = leads.filter(l => inside(l.napravljeno, from, t)).length, freshWas = leads.filter(l => inside(l.napravljeno, from - period * DAY, from)).length;
  const stages = (['nov', 'kontakt', 'ponuda', 'dogovor'] as Stage[]).map(faza => { const l = leads.filter(q => q.faza === faza); return { faza, n: l.length, sum: l.reduce((a, q) => a + (Number(q.vrednost) || 0), 0) }; });
  const months = Array.from({ length: 6 }, (_, i) => { const a = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1), b = new Date(now.getFullYear(), now.getMonth() - 4 + i, 1); return { key: dayKey(a).slice(0, 7), sum: paid(a.getTime(), b.getTime()) }; });
  const people = new Map<string, { name: string; n: number; sum: number }>(); for (const j of mine(d.jobs)) { const name = j.radnik?.trim(); if (!name || j.status !== 'gotov' || !inside(j.gotovo, from, t)) continue; const k = name.toLowerCase(), q = people.get(k) ?? { name, n: 0, sum: 0 }; people.set(k, { ...q, n: q.n + 1, sum: q.sum + (Number(j.cena) || 0) }); }
  const days = r.list.map(l => (Date.parse(l.zatvoreno!) - Date.parse(l.napravljeno)) / DAY).filter(n => n >= 0);
  return { won: r.won, lost: r.lost, rate: r.rate, rateWas: before.rate, paid: sum, paidShift: shift(sum, paid(from - period * DAY, from)), fresh, freshShift: shift(fresh, freshWas), stages, months, people: [...people.values()].sort((a, b) => b.sum - a.sum || b.n - a.n).slice(0, 5), /** Od upita do dogovora, u danima. */ days: days.length ? Math.round(days.reduce((a, b) => a + b, 0) / days.length) : null };
}
