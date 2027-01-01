// „trening u 8, popio sam dve čaše vode, čučanj 60x8”: više stvari u jednom redu, svaka ide na svoje mesto.
import { type Action, understand } from './assistant.ts';
import { parseTask } from './brief.ts';
import { type Goal, parseGoal } from './ciljevi.ts';
import { type Counter, parseCount } from './brojaci.ts';
import { feel } from './energija.ts';
import { type Debt, parseDebt } from './dugovi.ts';
import { homeCur } from './troskovi.ts';
import { eaten, estimate, type Macro } from './hrana.ts';
import { type Log, parseRun, parseSet } from './trening.ts';

export type Entry = { kind: 'radnja'; a: Action } | { kind: 'serija'; id: string; sets: { kg: number; n: number }[] } | { kind: 'cilj'; id: string; v: number } | { kind: 'brojac'; id: string; n: number } | { kind: 'energija'; n: number } | { kind: 'trcanje'; km: number; min: number } | { kind: 'hrana'; title: string; m: Macro } | { kind: 'dug'; d: Omit<Debt, 'id' | 'd'> };
export type Known = { goals: Goal[]; log: Log; counters: Counter[] };
/** Jelo se upisuje samo kad je sve sa tanjira u tablici. */
const meal = (text: string): Entry | null => { const t = eaten(text), m = t && estimate(t); return t && m ? { kind: 'hrana', title: t, m } : null; };
function one(text: string, now: Date, today: string, { goals, log, counters }: Known): Entry | null {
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
