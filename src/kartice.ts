// Kartice za učenje: pitanje, odgovor i pet kutija. Što bolje znaš, kartica ređe dolazi. Čista logika.
import { addDays, dayKey } from './brief.ts';

export type Flash = { id: string; q: string; a: string; /** Kutija, od 0 do 5. */ box: number; /** Kad je opet na redu. */ due: string };
export type Deck = { id: string; name: string; cards: Flash[] };
export type Decks = { decks: Deck[]; /** Koliko je odgovoreno po danu. */ days: Record<string, number> };
export const KARTICE = 'kartice', NO_DECKS: Decks = { decks: [], days: {} }, FREE_DECKS = 2, MOST_CARDS = 500, WAIT = [0, 1, 3, 7, 16, 35];
const LINE = /^(.+?)\s*(?:\t|\s[-–—=]\s|;|:\s)\s*(.+)$/;
/** Svaki red je „pitanje - odgovor”. Redovi bez odgovora se vraćaju da se poprave. */
export function readLines(text: string): { ok: [string, string][]; bad: string[] } { const ok: [string, string][] = [], bad: string[] = []; for (const l of text.split('\n').map(q => q.trim()).filter(Boolean)) { const m = l.match(LINE); if (m) ok.push([m[1].slice(0, 300), m[2].trim().slice(0, 500)]); else bad.push(l); } return { ok, bad }; }
export function addCards(d: Deck, rows: [string, string][], now: Date): Deck { const have = new Set(d.cards.map(c => c.q)), today = dayKey(now), fresh = rows.filter(([q]) => !have.has(q) && have.add(q)); return { ...d, cards: [...d.cards, ...fresh.map(([q, a], i) => ({ id: `${now.getTime()}-${i}`, q, a, box: 0, due: today }))].slice(0, MOST_CARDS) }; }
export const dueOf = (d: Deck, today: string) => d.cards.filter(c => c.due <= today);
/** Ne znam vraća na početak i dolazi opet danas. Znam pomera za kutiju dalje, a lako za dve. */
export function answer(v: Decks, deck: string, card: string, how: 'ne' | 'da' | 'lako', now: Date): Decks {
  const today = dayKey(now); return { days: Object.fromEntries(Object.entries({ ...v.days, [today]: (v.days[today] ?? 0) + 1 }).slice(-400)), decks: v.decks.map(d => (d.id !== deck ? d : { ...d, cards: d.cards.map(c => { if (c.id !== card) return c; const box = how === 'ne' ? 0 : Math.min(5, c.box + (how === 'lako' ? 2 : 1)); return { ...c, box, due: dayKey(addDays(now, WAIT[box])) }; }) })) };
}
/** Naučeno je ono što se vraća tek za nedelju ili ređe. */
export const known = (d: Deck) => d.cards.filter(c => c.box >= 3).length;
export const nextIn = (c: Flash, how: 'da' | 'lako') => WAIT[Math.min(5, c.box + (how === 'lako' ? 2 : 1))];
