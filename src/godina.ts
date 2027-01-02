// Godina u brojevima i značke: sve se računa iz onoga što je već na telefonu. Čista logika.
import type { Breaths } from './disanje.ts';
import type { Journal } from './dnevnik.ts';
import type { Titles } from './gledam.ts';
import type { History } from './istorija.ts';
import type { Decks } from './kartice.ts';
import type { Habit } from './navike.ts';
import type { Letters } from './pismo.ts';
import { bestStreak, type Score } from './poeni.ts';
import { type Currency, CURRENCIES } from './racuni.ts';
import type { Routines } from './rutine.ts';
import type { Log } from './trening.ts';
import type { Spend } from './troskovi.ts';
import type { Water } from './voda.ts';
import type { Wishes } from './zelje.ts';

export type All = { score: Score; history: History; habits: Habit[]; gym: Log; water: Water; /** Minuti fokusa po danu. */ focus: Record<string, number>; journal: Journal; spends: Spend[]; titles: Titles; wishes: Wishes; decks: Decks; breaths: Breaths; routines: Routines; letters: Letters };
const sum = (l: number[]) => l.reduce((a, n) => a + n, 0);
/** Zbir po danima iz zapisa „dan: broj”. */
const inDays = (v: Record<string, number>, y: string) => sum(Object.entries(v).filter(([k]) => k.startsWith(y)).map(([, n]) => n));
export type Year = {
  y: number; done: number; points: number; /** Obaveze po mesecima. */ months: number[]; top: { t: string; n: number } | null; ticks: number; habit: { t: string; n: number } | null; km: number; runs: number; gym: number; focus: number; water: number; days: number; mood: number | null; books: number; films: number; cards: number; /** Dani kad je bar nešto upisano. */ active: number; spent: { cur: Currency; n: number }[]; kept: { cur: Currency; n: number }[];
};
export function yearOf(v: All, y: number): Year {
  const k = `${y}-`, days = Object.entries(v.score.days).filter(([d]) => d.startsWith(k)), months = Array.from({ length: 12 }, (_, m) => sum(days.filter(([d]) => +d.slice(5, 7) === m + 1).map(([, q]) => q[0])));
  const by = new Map<string, { t: string; n: number }>(); for (const [d, h] of Object.entries(v.history)) if (d.startsWith(k)) for (const q of h.d) { const id = q.t.toLowerCase(), was = by.get(id); by.set(id, { t: q.t, n: (was?.n ?? 0) + 1 }); }
  const top = [...by.values()].sort((a, b) => b.n - a.n)[0], habits = v.habits.map(h => ({ t: h.title, n: h.days.filter(d => d.startsWith(k)).length })).sort((a, b) => b.n - a.n), runs = (v.gym.runs ?? []).filter(r => r.d.startsWith(k)), moods = Object.entries(v.journal).filter(([d]) => d.startsWith(k)).map(([, e]) => e.m as number), ended = v.titles.list.filter(t => t.done?.startsWith(k));
  const gym = Object.entries(v.gym.days).filter(([d, q]) => d.startsWith(k) && Object.keys(q).length).map(([d]) => d), money = (l: { cur?: Currency; n: number }[]) => CURRENCIES.map(cur => ({ cur, n: Math.round(sum(l.filter(q => q.cur === cur).map(q => q.n))) })).filter(q => q.n > 0);
  const active = new Set([...days.filter(([, q]) => q[0] > 0).map(([d]) => d), ...v.habits.flatMap(h => h.days), ...Object.keys(v.journal), ...runs.map(r => r.d), ...gym].filter(d => d.startsWith(k)));
  return {
    y, done: sum(months), points: sum(days.map(([, q]) => q[1])), months, top: top && top.n > 1 ? top : null, ticks: sum(habits.map(h => h.n)), habit: habits[0]?.n ? habits[0] : null, km: Math.round(sum(runs.map(r => r.km)) * 10) / 10, runs: runs.length, gym: gym.length, focus: inDays(v.focus, k), water: inDays(v.water.days, k), days: moods.length, mood: moods.length ? sum(moods) / moods.length : null,
    books: ended.filter(t => t.kind === 'knjiga').length, films: ended.filter(t => t.kind !== 'knjiga').length, cards: inDays(v.decks.days, k), active: active.size, spent: money(v.spends.filter(s => s.date.startsWith(k)).map(s => ({ cur: s.cur, n: s.amount }))), kept: money(v.wishes.list.filter(w => w.end?.how === 'ne' && w.end.d.startsWith(k)).map(w => ({ cur: w.cur, n: w.sum ?? 0 }))),
  };
}
/** Godine za koje ima bar jedan zapis, najnovija prva. Tekuća je uvek tu. */
export const years = (v: All, now: Date) => [...new Set([now.getFullYear(), ...[...Object.keys(v.score.days), ...Object.keys(v.journal), ...v.habits.flatMap(h => h.days), ...v.spends.map(s => s.date), ...(v.gym.runs ?? []).map(r => r.d)].map(d => +d.slice(0, 4)).filter(y => y > 2000 && y <= now.getFullYear())])].sort((a, b) => b - a).slice(0, 10);

export type Kind = 'obaveze' | 'niz' | 'navike' | 'trcanje' | 'trening' | 'fokus' | 'voda' | 'dnevnik' | 'knjige' | 'kartice' | 'disanje' | 'rutine' | 'zelje' | 'pisma';
/** Nazivi, šta se broji i pragovi: bronza, srebro, zlato. */
export const BADGES: Record<Kind, { name: string; what: string; steps: [number, number, number] }> = {
  obaveze: { name: 'Ruke od zlata', what: 'završenih obaveza', steps: [25, 250, 1000] }, niz: { name: 'Plamen', what: 'dana zaredom', steps: [7, 30, 100] }, navike: { name: 'Druga priroda', what: 'kvačica uz navike', steps: [20, 100, 500] }, rutine: { name: 'Kao sat', what: 'završenih rutina', steps: [5, 30, 150] },
  trcanje: { name: 'Daleki put', what: 'pretrčanih kilometara', steps: [10, 100, 500] }, trening: { name: 'Gvožđe', what: 'dana sa treningom', steps: [5, 50, 150] }, voda: { name: 'Izvor', what: 'čaša vode', steps: [50, 500, 2000] }, disanje: { name: 'Miran vetar', what: 'minuta disanja', steps: [10, 100, 500] },
  fokus: { name: 'Bez ometanja', what: 'sati fokusa', steps: [5, 50, 200] }, kartice: { name: 'Bistra glava', what: 'odgovorenih kartica', steps: [50, 500, 3000] }, knjige: { name: 'Moljac', what: 'pročitanih knjiga', steps: [1, 10, 50] }, dnevnik: { name: 'Hroničar', what: 'dana u dnevniku', steps: [7, 60, 300] }, zelje: { name: 'Hladna glava', what: 'želja koje su prošle', steps: [1, 10, 30] }, pisma: { name: 'Vremeplov', what: 'otvorenih pisama', steps: [1, 5, 12] },
};
export type Badge = { k: Kind; n: number; /** 0 dok nema nijedne, pa do 3. */ level: 0 | 1 | 2 | 3; next: number | null; part: number };
export function badges(v: All): Badge[] {
  const n: Record<Kind, number> = {
    obaveze: sum(Object.values(v.score.days).map(q => q[0])), niz: bestStreak(v.score), navike: sum(v.habits.map(h => h.days.length)), rutine: sum(Object.values(v.routines.days).map(d => d.length)), trcanje: Math.floor(sum((v.gym.runs ?? []).map(r => r.km))), trening: Object.values(v.gym.days).filter(d => Object.keys(d).length).length, voda: sum(Object.values(v.water.days)),
    disanje: Math.floor(sum(Object.values(v.breaths.days)) / 60), fokus: Math.floor(sum(Object.values(v.focus)) / 60), kartice: sum(Object.values(v.decks.days)), knjige: v.titles.list.filter(t => t.kind === 'knjiga' && t.done).length, dnevnik: Object.keys(v.journal).length, zelje: v.wishes.list.filter(w => w.end?.how === 'ne').length, pisma: v.letters.list.filter(l => l.read).length,
  };
  return (Object.keys(BADGES) as Kind[]).map(k => { const { steps } = BADGES[k], level = steps.filter(s => n[k] >= s).length as Badge['level'], next = (steps as readonly number[])[level] ?? null, from = level ? steps[level - 1] : 0; return { k, n: n[k], level, next, part: next === null ? 1 : Math.max(0, Math.min(1, (n[k] - from) / (next - from))) }; });
}
/** Osvojeno ostaje i kad se stari dani obrišu sa telefona. */
export type Won = Partial<Record<Kind, number>>;
export const ZNACKE = 'znacke';
export const keepWon = (was: Won, list: Badge[]): Won => { const up = list.filter(b => b.level > (was[b.k] ?? 0)); return up.length ? { ...was, ...Object.fromEntries(up.map(b => [b.k, b.level])) } : was; };
