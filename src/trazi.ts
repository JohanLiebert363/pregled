// Pretraga svega što je upisano u aplikaciju. Radi na telefonu, bez interneta i bez AI-ja.
import { type CalEvent, dayKey, hhmm, type Task } from './brief.ts';
import { dayMonth, type Special } from './dates.ts';
import { type Journal, MOODS } from './dnevnik.ts';
import { low, tr } from './i18n.ts';
import type { Habit } from './navike';
import { type Bill, billSub, money } from './racuni.ts';
import { repeating, repeatLabel } from './repeat.ts';
import type { Buy } from './shop';
import type { Spend } from './troskovi';
import { matches, parts, sorted, type Zapis } from './zapisi.ts';

export type Kind = 'obaveza' | 'dogadjaj' | 'beleska' | 'datum' | 'kupovina' | 'racun' | 'trosak' | 'navika' | 'dnevnik';
export type Hit = { kind: Kind; id: string; title: string; sub?: string };
export type Pile = { tasks: Task[]; events: CalEvent[]; notes: Zapis[]; dates: Special[]; shop: Buy[]; bills: Bill[]; spends: Spend[]; habits: Habit[]; journal: Journal };
export const NAMES: Record<Kind, string> = { obaveza: 'Obaveze', dogadjaj: 'Kalendar', beleska: 'Beleške', datum: 'Datumi', kupovina: 'Kupovina', racun: 'Računi', trosak: 'Troškovi', navika: 'Navike', dnevnik: 'Dnevnik' };
export const PER_KIND = 8;

/** Grupe redom kojim se najčešće traži. `more` je koliko ih se ne vidi. */
export function search(p: Pile, query: string): { kind: Kind; hits: Hit[]; more: number }[] {
  const q = query.trim(); if (q.length < 2) return [];
  const has = (...t: (string | undefined)[]) => matches(t.filter(Boolean).join(' '), q);
  const all: Record<Kind, Hit[]> = {
    obaveza: p.tasks.filter(t => has(t.title, t.place, ...(t.steps ?? []).map(s => s.t))).sort((a, b) => +a.done - +b.done || a.date.localeCompare(b.date)).map(t => ({ kind: 'obaveza', id: t.id, title: t.title, sub: [t.done ? tr('Završeno') : '', repeating(t) ? repeatLabel(t) : dayMonth(t.date), t.time].filter(Boolean).join(', ') })),
    dogadjaj: p.events.filter(e => has(e.title, e.place)).sort((a, b) => a.start - b.start).map(e => ({ kind: 'dogadjaj', id: e.id, title: e.title, sub: [dayMonth(dayKey(new Date(e.start))), e.allDay ? low(tr('Ceo dan')) : hhmm(e.start)].join(', ') })),
    beleska: sorted(p.notes).filter(z => has(z.text)).map(z => { const { title, rest } = parts(z.text); return { kind: 'beleska', id: z.id, title, sub: rest }; }),
    datum: p.dates.filter(d => has(d.title)).map(d => ({ kind: 'datum', id: d.id, title: d.title, sub: dayMonth(`2028-${d.md}`) })),
    kupovina: p.shop.filter(b => has(b.title)).map(b => ({ kind: 'kupovina', id: b.id, title: b.title, sub: b.done ? tr('Kupljeno') : undefined })),
    racun: p.bills.filter(b => has(b.title)).map(b => ({ kind: 'racun', id: b.id, title: b.title, sub: billSub(b) })),
    trosak: p.spends.filter(s => has(s.title)).sort((a, b) => b.date.localeCompare(a.date)).map(s => ({ kind: 'trosak', id: s.id, title: s.title, sub: `${money(s.amount, s.cur)}, ${dayMonth(s.date)}` })),
    navika: p.habits.filter(h => has(h.title)).map(h => ({ kind: 'navika', id: h.id, title: h.title })),
    dnevnik: Object.entries(p.journal).filter(([, e]) => has(e.t)).sort(([a], [b]) => b.localeCompare(a)).map(([k, e]) => ({ kind: 'dnevnik', id: k, title: e.t!.trim(), sub: `${dayMonth(k)}, ${low(tr(MOODS[e.m - 1][2]))}` })),
  };
  return (Object.keys(NAMES) as Kind[]).filter(k => all[k].length).map(kind => ({ kind, hits: all[kind].slice(0, PER_KIND), more: Math.max(0, all[kind].length - PER_KIND) }));
}
