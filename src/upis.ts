// „trening u 8, popio sam dve čaše vode, čučanj 60x8”: više stvari u jednom redu, svaka ide na svoje mesto.
import { type Habit, saidHabit } from './navike.ts';
import { saidTalk } from './krug.ts';
import { saidWater } from './biljke.ts';
import { type Income, saidIncome } from './bilans.ts';
import { type Action, plain, understand } from './assistant.ts';
import { type Fill, parseFill } from './auto.ts';
import { type Food, parseFood } from './ostava.ts';
import { parseTimer } from './tajmeri.ts';
import { parseWish, type Wish } from './zelje.ts';
import type { Pets } from './ljubimci.ts';
import { type Quick, quick } from './recenice.ts';
import { type Kind, parseReading, type Reading } from './merenja.ts';
import { type Part, readBody } from './telo.ts';
import { type Gift, parseGift } from './pokloni.ts';
import { parseTask } from './brief.ts';
import { type Goal, parseGoal } from './ciljevi.ts';
import { type Counter, parseCount } from './brojaci.ts';
import { feel } from './energija.ts';
import { type Debt, parseDebt } from './dugovi.ts';
import { homeCur } from './troskovi.ts';
import { eaten, estimate, type Macro } from './hrana.ts';
import { type Log, parseRun, parseSet } from './trening.ts';

export type Entry = { kind: 'radnja'; a: Action } | { kind: 'serija'; id: string; sets: { kg: number; n: number }[] } | { kind: 'cilj'; id: string; v: number } | { kind: 'brojac'; id: string; n: number } | { kind: 'energija'; n: number } | { kind: 'trcanje'; km: number; min: number } | { kind: 'hrana'; title: string; m: Macro } | { kind: 'dug'; d: Omit<Debt, 'id' | 'd'> }
  | { kind: 'tajmer'; t: { name: string; ms: number } } | { kind: 'ostava'; q: Omit<Food, 'id'> } | { kind: 'zelja'; w: Pick<Wish, 'title' | 'sum' | 'cur'> } | { kind: 'ocena'; id: string; n: number } | { kind: 'gorivo'; f: Omit<Fill, 'id' | 'd'> } | { kind: 'poslednji'; id: string } | { kind: 'merenje'; r: Omit<Reading, 'at'> } | { kind: 'poklon'; g: Omit<Gift, 'id'> } | { kind: 'telo'; k: Part; v: number } | { kind: 'jednom'; t: string } | { kind: 'navika'; id: string; n: number } | { kind: 'krug'; ids: string[] } | { kind: 'biljke'; ids: string[] | 'sve' } | { kind: 'prihod'; i: Omit<Income, 'id'> } | Quick;
export type Known = { goals: Goal[]; log: Log; counters: Counter[]; subjects?: { id: string; title: string }[]; things?: { id: string; title: string }[]; pets?: Pets; /** Ime bebe. */ baby?: string; chores?: { id: string; title: string }[]; boards?: { id: string; title: string }[]; parties?: { id: string; title: string }[]; /** Šta se meri u „Gde ide vreme”. */ timed?: { id: string; title: string }[]; plants?: { id: string; name: string }[]; habits?: Habit[]; friends?: { id: string; name: string }[] };
/** Jelo se upisuje samo kad je sve sa tanjira u tablici. */
const meal = (text: string): Entry | null => { const t = eaten(text), m = t && estimate(t); return t && m ? { kind: 'hrana', title: t, m } : null; };
/** „Matematike”, „matematici”: poslednji glasovi smeju da se promene. */
const sameSubject = (said: string, title: string) => { const a = plain(said).trim(), b = plain(title).trim(); return a === b || (b.length > 3 && Math.abs(a.length - b.length) <= 2 && a.startsWith(b.slice(0, /[aeiou]$/.test(b) ? -2 : b.length))); };
const READ: [RegExp, Kind][] = [[/^(?:krvni\s+)?(?:pritisak|blood pressure|bp|blutdruck|vérnyomás(?:om)?)\s*(?:mi je|je|is|ist)?\s*:?\s*(?=\d)/i, 'pritisak'], [/^(?:šećer|secer|blood sugar|blutzucker|vércukor(?:om)?)\s*(?:mi je|je|is|ist)?\s*:?\s*(?=(?:\d+[.,]\d|\d+\s*(?:mmol|mg|pre\b|posle|before|after|vor\b|nach))(?!\d*\s*k?g\b))/i, 'secer'], [/^(?:telesna\s+)?(?:temperatura|temperature|fever|temperatur|fieber|láz(?:am)?)\s*(?:mi je|je|is|ist)?\s*:?\s*(?=3[4-9]|4[0-3])/i, 'temp']];
const BODY: [RegExp, Part][] = [[/^(?:(?:moja\s+)?(?:težina|tezina)|(?:my\s+)?weight|(?:mein\s+)?gewicht|(?:test)?súly(?:om)?)\s*(?:mi je|je|is|ist)?\s*:?\s*(?=\d)/i, 'tezina'], [/^(?:(?:obim\s+)?struka?|waist|taille|derékbőség)\s*(?:mi je|je|is|ist)?\s*:?\s*(?=\d)/i, 'struk'], [/^(?:kukovi|hips|hüfte|csípő)\s*(?:su|are|ist)?\s*:?\s*(?=\d)/i, 'kukovi']];
/** Upis u alat traži svoju reč, da obična obaveza nikad ne završi na pogrešnom mestu. */
function tool(text: string, now: Date, known: Known): Entry | null {
  const { subjects = [], things = [] } = known;
  const t = text.trim(); let m = t.match(/^(?:(?:navij|pokreni|stavi|uključi|set|start|stelle?|indíts)\s+)?(?:mi\s+)?(?:an?\s+|einen\s+|egy\s+)?(?:tajmer|timer|időzítő)[a-z]*\b(.*)$/iu);
  if (m) { const q = parseTimer(m[1].replace(/^\s*(?:na|za|od|for|auf|für|of)\s+/i, '').trim()); if (q) return { kind: 'tajmer', t: q }; }
  m = t.match(/^(?:ostava|pantry|vorrat|kamra)\s*:\s*(.+)$/i) ?? t.match(/^(.+?)\s+(?:u (?:frižider|frizider|ostavu|zamrzivač|zamrzivac)|in(?:to)? the (?:fridge|pantry)|in den kühlschrank|a hűtőbe)[.!]?$/i);
  if (m) { const q = parseFood(m[1].replace(/^(?:stavi|dodaj|imam|put|add|leg|ich habe)\s+/i, ''), now); if (q) return { kind: 'ostava', q }; }
  m = t.match(/^(?:želim|zelim|želja:|zelja:|lista želja:|wish:|i want|ich wünsche mir|ich möchte|szeretnék)\s+(?!da\s|to\s)(.+)$/i); if (m) { const w = parseWish(m[1], homeCur()); if (w?.sum) return { kind: 'zelja', w }; }
  m = t.match(/^(?:(?:dobi(?:o|la|h)? sam|ocena|imam|grade|got an?|note|jegy)\s+)?(\d{1,2})\s+(?:iz|in|aus)\s+(.+?)[.!]?$/i); if (m) { const s = subjects.find(q => sameSubject(m![2], q.title)); if (s && +m[1] >= 1 && +m[1] <= 10) return { kind: 'ocena', id: s.id, n: +m[1] }; }
  if (/\b(?:sipa|toci|tank|goriv|benzin|dizel|fuel|getankt|filled up)/.test(plain(t))) { const q = parseFill(t, homeCur()); if (q) return { kind: 'gorivo', f: q }; }
  const hab = saidHabit(t, known.habits ?? []); if (hab) return { kind: 'navika', ...hab };
  const talk = saidTalk(t, known.friends ?? []); if (talk) return { kind: 'krug', ids: talk };
  const wet = saidWater(t, known.plants ?? []); if (wet) return { kind: 'biljke', ids: wet };
  const inn = saidIncome(t, now, homeCur()); if (inn) return { kind: 'prihod', i: inn };
  for (const [rx, k] of READ) if (rx.test(t)) { const r = parseReading(t.replace(rx, ''), k); if (r) return { kind: 'merenje', r }; }
  // Ko ima cilj za težinu, upis i dalje ide u cilj.
  if (!parseGoal(t, known.goals)) for (const [rx, k] of BODY) if (rx.test(t)) { const v = readBody(t.replace(rx, '').replace(/[.!]$/, ''), k); if (v !== null) return { kind: 'telo', k, v }; }
  m = t.match(/^(?:ideja za )?(?:poklon|gift|geschenk|ajándék)\s+(?:za\s+|for\s+|für\s+)?([^:]{2,40}:.+)$/i); if (m) { if (/\sza\s/i.test(t.split(':')[0])) m[1] = m[1].replace(/u(?=\s*:)/, 'a'); /* „za Anu” je Ana */ const g = parseGift(m[1], homeCur()); if (g) return { kind: 'poklon', g }; }
  m = t.match(/^(?:jednog dana|nekad|nekada|someday|irgendwann|egyszer|valamikor)\s*[:,]?\s+(?:bih\s+|hoću\s+|želim\s+)?(?:da\s+)?(\S.{2,})$/iu); if (m) return { kind: 'jednom', t: m[1].replace(/[.!]$/, '') };
  m = t.match(/^(?:urađeno|uradjeno|obavljeno|done|erledigt|kész)\s*:?\s+(.+?)[.!]?$/i); if (m) { const q = things.find(q => plain(q.title) === plain(m![1])); if (q) return { kind: 'poslednji', id: q.id }; }
  return quick(text, known);
}
function one(text: string, now: Date, today: string, known: Known): Entry | null {
  const { goals, log, counters } = known, x = tool(text, now, known); if (x) return x;
  const e = feel(text); if (e !== null) return { kind: 'energija', n: e };
  const c = parseCount(text, counters); if (c) return { kind: 'brojac', ...c };
  const r = parseRun(text); if (r) return { kind: 'trcanje', ...r };
  const f = meal(text); if (f) return f;
  const q = parseDebt(text, homeCur(), []); if (q) return { kind: 'dug', d: q };
  const g = parseGoal(text, goals); if (g) return { kind: 'cilj', id: g.goal.id, v: g.v };
  const s = parseSet(text, log); if (s) return { kind: 'serija', id: s.move.id, sets: s.sets };
  const a = understand(text, now, today);
  return a && (a.id === 'trosak' || (a.id === 'voda' && a.n > 0) || (a.id === 'zapisi' && !!a.task)) ? { kind: 'radnja', a } : null;
}
const QUESTION = /\?|^(?:šta|sta|kako|koliko|zašto|zasto|kada?|gde|da li|what|how|why|when|where|should|was|wie|warum|wann|mit|hogyan|miért|mikor)(?![a-zčćžšđ])/i;
/** null znači da je ovo jedna obična obaveza, ili da bar jedan deo nije jasan, pa se red ne cepa. */
export function entries(text: string, now: Date, today: string, known: Known): Entry[] | null {
  const food = meal(text.trim()); if (food) return [food]; // „ručak: piletina, pirinač” je jedan obrok
  const plainTask = (e: Entry | null) => e?.kind === 'radnja' && e.a.id === 'zapisi', bits = text.split(/[;\n]+|,(?!\d)/).map(s => s.trim()).filter(Boolean);
  if (bits.length > 1 && bits.length <= 8) {
    let list = bits.map(b => one(b, now, today, known));
    // „umoran sam, nazovi mamu”: uz energiju, broj ili seriju ostatak su obične obaveze.
    if (list.some(e => e && (e.kind !== 'radnja' || e.a.id === 'voda'))) list = bits.map((b, i) => { const e = list[i]; if (e || QUESTION.test(b)) return e; const task = parseTask(b, now, today); return task && { kind: 'radnja', a: { id: 'zapisi', task } }; });
    // „zubar u 10, poneti knjižicu” ostaje jedna obaveza: deo bez vremena nije posebna stavka.
    if (list.every((e): e is Entry => !!e && (e.kind !== 'radnja' || e.a.id !== 'zapisi' || !!e.a.task?.time || list.some(q => q && (q.kind !== 'radnja' || q.a.id === 'voda'))))) return list;
  }
  const whole = one(text.trim(), now, today, known); return whole && !plainTask(whole) ? [whole] : null;
}
