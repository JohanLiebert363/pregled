// Pretraga svega što je upisano u aplikaciju. Radi na telefonu, bez interneta i bez AI-ja.
import { type CalEvent, dayKey, hhmm, type Task } from './brief.ts';
import { dayMonth, type Special } from './dates.ts';
import { type Journal, MOODS } from './dnevnik.ts';
import { low, tr } from './i18n.ts';
import { findTools } from './alati.ts';
import type { Circle } from './krug.ts';
import type { Lents } from './pozajmljeno.ts';
import type { Plants } from './biljke.ts';
import type { Debts } from './dugovi.ts';
import type { Decks } from './kartice.ts';
import type { Menu } from './meni.ts';
import { until, type Warranties } from './garancije.ts';
import type { Papers } from './dokumenta.ts';
import type { Clubs } from './kodovi.ts';
import type { Loans } from './kredit.ts';
import type { Home } from './kucni.ts';
import type { Pets } from './ljubimci.ts';
import { goalOf, type Savers } from './stednja.ts';
import type { Titles } from './gledam.ts';
import type { Pantry } from './ostava.ts';
import type { Parties } from './proslava.ts';
import { type Boards, COLS } from './tabla.ts';
import type { Times } from './projekti.ts';
import type { Someday } from './vise.ts';
import type { Gifts } from './pokloni.ts';
import type { Trips } from './putovanja.ts';
import type { Wishes } from './zelje.ts';
import type { Things } from './poslednji.ts';
import type { Habit } from './navike';
import { type Bill, billSub, money } from './racuni.ts';
import { repeating, repeatLabel } from './repeat.ts';
import type { Buy } from './shop';
import type { Spend } from './troskovi';
import { matches, parts, sorted, type Zapis } from './zapisi.ts';

export type Kind = 'obaveza' | 'dogadjaj' | 'beleska' | 'datum' | 'kupovina' | 'racun' | 'trosak' | 'navika' | 'dnevnik' | 'recept' | 'kartica' | 'dug' | 'poslednji' | 'put' | 'poklon' | 'ostava' | 'garancija' | 'zelja' | 'naslov' | 'dokument' | 'ljubimac' | 'kuca' | 'kredit' | 'stednja' | 'klub' | 'tabla' | 'proslava' | 'jednom' | 'projekat' | 'biljka' | 'pozajmica' | 'osoba' | 'alat';
export type Hit = { kind: Kind; id: string; title: string; sub?: string };
export type Pile = { tasks: Task[]; events: CalEvent[]; notes: Zapis[]; dates: Special[]; shop: Buy[]; bills: Bill[]; spends: Spend[]; habits: Habit[]; journal: Journal; menu?: Menu; decks?: Decks; debts?: Debts; things?: Things; travels?: Trips; gifts?: Gifts; pantry?: Pantry; warranties?: Warranties; wishes?: Wishes; titles?: Titles; clubs?: Clubs; boards?: Boards; parties?: Parties; someday?: Someday; plants?: Plants; lents?: Lents; circle?: Circle; times?: Times; papers?: Papers; pets?: Pets; chores?: Home; loans?: Loans; savers?: Savers };
export const NAMES: Record<Kind, string> = { obaveza: 'Obaveze', dogadjaj: 'Kalendar', beleska: 'Beleške', datum: 'Datumi', kupovina: 'Kupovina', racun: 'Računi', trosak: 'Troškovi', navika: 'Navike', dnevnik: 'Dnevnik', recept: 'Recepti', kartica: 'Kartice', dug: 'Ko kome duguje', poslednji: 'Poslednji put', put: 'Putovanja', poklon: 'Pokloni', ostava: 'Ostava', garancija: 'Garancije', zelja: 'Lista želja', naslov: 'Čitam i gledam', dokument: 'Dokumenta', ljubimac: 'Ljubimci', kuca: 'Kućni poslovi', kredit: 'Kredit', stednja: 'Štednja', klub: 'Klub kartice', tabla: 'Tabla', proslava: 'Proslava', jednom: 'Jednog dana', projekat: 'Gde ide vreme', biljka: 'Biljke', pozajmica: 'Pozajmljeno', osoba: 'Ostani u kontaktu', alat: 'Alati' };
export const PER_KIND = 8;

/** Grupe redom kojim se najčešće traži. `more` je koliko ih se ne vidi. */
export function search(p: Pile, query: string): { kind: Kind; hits: Hit[]; more: number }[] {
  const q = query.trim(); if (q.length < 2) return [];
  const has = (...t: (string | undefined)[]) => matches(t.filter(Boolean).join(' '), q);
  const all: Record<Kind, Hit[]> = {
    obaveza: p.tasks.filter(t => has(t.title, t.place, t.info, ...(t.steps ?? []).map(s => s.t))).sort((a, b) => +a.done - +b.done || a.date.localeCompare(b.date)).map(t => ({ kind: 'obaveza', id: t.id, title: t.title, sub: [t.done ? tr('Završeno') : '', repeating(t) ? repeatLabel(t) : dayMonth(t.date), t.time].filter(Boolean).join(', ') })),
    dogadjaj: p.events.filter(e => has(e.title, e.place)).sort((a, b) => a.start - b.start).map(e => ({ kind: 'dogadjaj', id: e.id, title: e.title, sub: [dayMonth(dayKey(new Date(e.start))), e.allDay ? low(tr('Ceo dan')) : hhmm(e.start)].join(', ') })),
    beleska: sorted(p.notes).filter(z => has(z.text)).map(z => { const { title, rest } = parts(z.text); return { kind: 'beleska', id: z.id, title, sub: rest }; }),
    datum: p.dates.filter(d => has(d.title)).map(d => ({ kind: 'datum', id: d.id, title: d.title, sub: dayMonth(`2028-${d.md}`) })),
    kupovina: p.shop.filter(b => has(b.title)).map(b => ({ kind: 'kupovina', id: b.id, title: b.title, sub: b.done ? tr('Kupljeno') : undefined })),
    racun: p.bills.filter(b => has(b.title)).map(b => ({ kind: 'racun', id: b.id, title: b.title, sub: billSub(b) })),
    trosak: p.spends.filter(s => has(s.title)).sort((a, b) => b.date.localeCompare(a.date)).map(s => ({ kind: 'trosak', id: s.id, title: s.title, sub: `${money(s.amount, s.cur)}, ${dayMonth(s.date)}` })),
    navika: p.habits.filter(h => has(h.title)).map(h => ({ kind: 'navika', id: h.id, title: h.title })),
    dnevnik: Object.entries(p.journal).filter(([, e]) => has(e.t)).sort(([a], [b]) => b.localeCompare(a)).map(([k, e]) => ({ kind: 'dnevnik', id: k, title: e.t!.trim(), sub: `${dayMonth(k)}, ${low(tr(MOODS[e.m - 1][2]))}` })),
    recept: (p.menu?.recipes ?? []).filter(r => has(r.name, ...r.items)).map(r => ({ kind: 'recept', id: r.id, title: r.name, sub: r.items.join(', ') })),
    kartica: (p.decks?.decks ?? []).flatMap(d => d.cards.filter(c => has(c.q, c.a)).map(c => ({ kind: 'kartica' as const, id: `${d.id}/${c.id}`, title: c.q, sub: `${c.a}, ${d.name}` }))),
    dug: (p.debts?.list ?? []).filter(d => has(d.who, d.what)).slice().reverse().map(d => ({ kind: 'dug', id: d.id, title: d.who, sub: [money(Math.abs(d.n), d.cur), d.what, dayMonth(d.d)].filter(Boolean).join(', ') })),
    poslednji: (p.things?.list ?? []).filter(t => has(t.title)).map(t => ({ kind: 'poslednji', id: t.id, title: t.title, sub: t.log.length ? dayMonth(t.log.at(-1)!) : undefined })),
    put: (p.travels?.list ?? []).flatMap(t => [...(has(t.title, t.note) ? [{ kind: 'put' as const, id: t.id, title: t.title, sub: `${dayMonth(t.from)} – ${dayMonth(t.to)}` }] : []), ...t.plan.filter(s => has(s.t)).map(s => ({ kind: 'put' as const, id: `${t.id}/${s.id}`, title: s.t, sub: [t.title, dayMonth(s.d), s.time].filter(Boolean).join(', ') }))]),
    poklon: (p.gifts?.list ?? []).filter(g => has(g.who, g.what)).map(g => ({ kind: 'poklon', id: g.id, title: g.what, sub: [g.who, g.y && `${g.y}.`].filter(Boolean).join(', ') })),
    ostava: (p.pantry?.list ?? []).filter(x => has(x.title)).map(x => ({ kind: 'ostava', id: x.id, title: x.title, sub: x.until && tr`do ${dayMonth(x.until)}` })),
    garancija: (p.warranties?.list ?? []).filter(w => has(w.title, w.note)).map(w => ({ kind: 'garancija', id: w.id, title: w.title, sub: [tr`do ${dayMonth(until(w))} ${until(w).slice(0, 4)}.`, w.note].filter(Boolean).join(', ') })),
    zelja: (p.wishes?.list ?? []).filter(w => has(w.title)).map(w => ({ kind: 'zelja', id: w.id, title: w.title, sub: w.sum ? money(w.sum, w.cur!) : undefined })),
    naslov: (p.titles?.list ?? []).filter(t => has(t.name)).map(t => ({ kind: 'naslov', id: t.id, title: t.name, sub: t.done ? tr('Završeno') : undefined })),
    dokument: (p.papers?.list ?? []).filter(d => has(d.title, d.note)).map(d => ({ kind: 'dokument', id: d.id, title: d.title, sub: [tr`do ${dayMonth(d.until)} ${d.until.slice(0, 4)}.`, d.note].filter(Boolean).join(', ') })),
    ljubimac: (p.pets?.list ?? []).filter(x => has(x.name)).map(x => ({ kind: 'ljubimac', id: x.id, title: x.name })),
    kuca: (p.chores?.list ?? []).filter(c => has(c.title, c.room)).map(c => ({ kind: 'kuca', id: c.id, title: c.title, sub: c.room })),
    kredit: (p.loans?.list ?? []).filter(l => has(l.title)).map(l => ({ kind: 'kredit', id: l.id, title: l.title, sub: money(l.sum, l.cur) })),
    stednja: (p.savers?.list ?? []).filter(x => has(x.title)).map(x => ({ kind: 'stednja', id: x.id, title: x.title, sub: money(goalOf(x), x.cur) })),
    klub: (p.clubs?.list ?? []).filter(x => has(x.name)).map(x => ({ kind: 'klub', id: x.id, title: x.name })),
    tabla: (p.boards?.list ?? []).flatMap(b => [...(has(b.title) ? [{ kind: 'tabla' as const, id: b.id, title: b.title }] : []), ...b.cards.filter(c => has(c.t)).map(c => ({ kind: 'tabla' as const, id: `${b.id}/${c.id}`, title: c.t, sub: `${b.title}, ${low(tr(COLS[c.c]))}` }))]),
    proslava: (p.parties?.list ?? []).flatMap(t => [...(has(t.title) ? [{ kind: 'proslava' as const, id: t.id, title: t.title, sub: dayMonth(t.date) }] : []), ...t.guests.filter(g => has(g.name)).map(g => ({ kind: 'proslava' as const, id: `${t.id}/${g.id}`, title: g.name, sub: t.title }))]),
    jednom: (p.someday?.list ?? []).filter(x => has(x.t)).map(x => ({ kind: 'jednom', id: x.id, title: x.t })),
    projekat: (p.times?.list ?? []).filter(x => has(x.name)).map(x => ({ kind: 'projekat', id: x.id, title: x.name })),
    biljka: (p.plants?.list ?? []).filter(x => has(x.name)).map(x => ({ kind: 'biljka', id: x.id, title: x.name, sub: x.log.length ? dayMonth(x.log.at(-1)!) : undefined })),
    pozajmica: (p.lents?.list ?? []).filter(x => !x.done && (has(x.what) || has(x.who))).map(x => ({ kind: 'pozajmica', id: x.id, title: x.what, sub: x.who || undefined })),
    osoba: (p.circle?.list ?? []).filter(x => has(x.name) || (!!x.ask && has(x.ask))).map(x => ({ kind: 'osoba', id: x.id, title: x.name, sub: x.log.length ? dayMonth(x.log.at(-1)!) : undefined })),
    alat: findTools(q).filter(t => has(tr(t[1]), t[1])).map(t => ({ kind: 'alat', id: t[0], title: tr(t[1]), sub: tr(t[3]) })),
  };
  return (Object.keys(NAMES) as Kind[]).filter(k => all[k].length).map(kind => ({ kind, hits: all[kind].slice(0, PER_KIND), more: Math.max(0, all[kind].length - PER_KIND) }));
}
