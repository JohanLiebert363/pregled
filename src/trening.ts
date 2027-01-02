// Trening: serije po vežbi, šta je bilo prošli put i koji mišići su skoro radili. Ostaje na telefonu.
import { plain } from './assistant.ts';
import { addDays, dayKey } from './brief.ts';
import { tr } from './i18n.ts';
import type { GymPlan } from './teretana.ts';
import { dayNumber } from './navike.ts';

export const MUSCLES = { grudi: 'Grudi', ramena: 'Ramena', biceps: 'Biceps', triceps: 'Triceps', stomak: 'Stomak', ledja: 'Leđa', krsta: 'Donja leđa', zadnjica: 'Zadnjica', butine: 'Butine', loza: 'Zadnja loža', listovi: 'Listovi' } as const;
export type Muscle = keyof typeof MUSCLES;
export type Move = { id: string; name: string; m: Muscle[]; /** Radi se svojom težinom, pa kilogrami nisu obavezni. */ body?: boolean };
export type Set = { kg: number; n: number };
export type Log = { /** Po danu, pa po vežbi. */ days: Record<string, Record<string, Set[]>>; own: Move[]; /** Trčanja, najnovije na kraju. */ runs?: Run[]; /** Planovi treninga. */ plans?: GymPlan[]; /** Odmor između serija u sekundama, 0 je bez odbrojavanja. */ rest?: number };
export type Run = { id: string; d: string; km: number; min: number; /** Put sa GPS-a, zapis iz ruta.ts. */ path?: string; /** Sekunde po kilometru. */ parts?: number[] };
export const TRENING = 'trening', NO_LOG: Log = { days: {}, own: [] }, MOST_SETS = 12, MOST_OWN = 30;
const KEEP = 400, /** Put se čuva za ovoliko poslednjih trčanja. */ PATHS = 60;
export const MOVES: Move[] = [
  { id: 'cucanj', name: 'Čučanj', m: ['butine', 'zadnjica'] }, { id: 'benc', name: 'Potisak sa klupe', m: ['grudi', 'triceps', 'ramena'] }, { id: 'mrtvo', name: 'Mrtvo dizanje', m: ['krsta', 'loza', 'zadnjica', 'ledja'] },
  { id: 'zgib', name: 'Zgibovi', m: ['ledja', 'biceps'], body: true }, { id: 'sklek', name: 'Sklekovi', m: ['grudi', 'triceps'], body: true }, { id: 'veslanje', name: 'Veslanje', m: ['ledja', 'biceps'] },
  { id: 'rame', name: 'Potisak iznad glave', m: ['ramena', 'triceps'] }, { id: 'letenje', name: 'Bočno podizanje', m: ['ramena'] }, { id: 'biceps', name: 'Pregib za biceps', m: ['biceps'] }, { id: 'triceps', name: 'Ekstenzija za triceps', m: ['triceps'] },
  { id: 'iskorak', name: 'Iskorak', m: ['butine', 'zadnjica'] }, { id: 'nozna', name: 'Nožna presa', m: ['butine', 'zadnjica'] }, { id: 'loza', name: 'Pregib za zadnju ložu', m: ['loza'] }, { id: 'most', name: 'Podizanje kukova', m: ['zadnjica', 'loza'] },
  { id: 'listovi', name: 'Podizanje na prste', m: ['listovi'] }, { id: 'trbusnjak', name: 'Trbušnjaci', m: ['stomak'], body: true }, { id: 'noge', name: 'Podizanje nogu', m: ['stomak'], body: true }, { id: 'propadanje', name: 'Propadanja', m: ['triceps', 'grudi'], body: true },
];
export const allMoves = (l: Log): Move[] => [...MOVES, ...l.own];
export const nameOf = (m: Move) => (MOVES.includes(m) ? tr(m.name) : m.name);

export const setsOn = (l: Log, key: string, id: string): Set[] => l.days[key]?.[id] ?? [];
/** Poslednji dan pre `key` kad je ta vežba rađena. */
export function lastTime(l: Log, id: string, key: string): { key: string; sets: Set[] } | null {
  const k = Object.keys(l.days).filter(d => d < key && l.days[d][id]?.length).sort().at(-1); return k ? { key: k, sets: l.days[k][id] } : null;
}
/** Težina i ponavljanja zajedno, da „više kila, manje ponavljanja” može da se poredi. Bez kila se broje ponavljanja. */
const power = (s: Set) => (s.kg ? s.kg * (1 + s.n / 30) : s.n / 1000);
export const beats = (now: Set, was?: Set) => !!was && now.n > 0 && power(now) > power(was) + 1e-9;
export const sayHow = (s: Set) => (s.kg ? `${s.kg} kg × ${s.n}` : `${s.n}×`);
/** Prazna vežba i prazan dan se ne čuvaju. */
export function putSets(l: Log, key: string, id: string, sets: Set[]): Log {
  const ok = sets.slice(0, MOST_SETS).map(s => ({ kg: Math.min(999, Math.max(0, Math.round(s.kg * 4) / 4)), n: Math.min(999, Math.max(0, Math.round(s.n))) })), { [id]: _, ...rest } = l.days[key] ?? {}, day = ok.length ? { ...rest, [id]: ok } : rest;
  const from = dayKey(addDays(new Date(`${key}T12:00:00`), -KEEP)), { [key]: __, ...days } = l.days, kept = Object.fromEntries(Object.entries(days).filter(([d]) => d >= from));
  return { ...l, days: Object.keys(day).length ? { ...kept, [key]: day } : kept };
}
export const doneMoves = (l: Log, key: string) => Object.keys(l.days[key] ?? {});
export const trained = (l: Log, now: Date) => Array.from({ length: 7 }, (_, i) => dayKey(addDays(now, -i))).filter(k => l.days[k]).length;
/** Pre koliko dana je mišić radio, u poslednjih sedam. */
export function muscleAge(l: Log, now: Date): Partial<Record<Muscle, number>> {
  const today = dayNumber(dayKey(now)), by = new Map(allMoves(l).map(m => [m.id, m])), out: Partial<Record<Muscle, number>> = {};
  for (const [k, day] of Object.entries(l.days)) { const ago = today - dayNumber(k); if (ago < 0 || ago > 6) continue; for (const id of Object.keys(day)) for (const m of by.get(id)?.m ?? []) out[m] = Math.min(out[m] ?? 9, ago); }
  return out;
}
/** Najbolja serija po danima, za poslednjih `most` puta. */
export const bestBy = (l: Log, id: string, most = 8): { key: string; best: Set }[] => Object.keys(l.days).filter(d => l.days[d][id]?.length).sort().slice(-most).map(key => ({ key, best: [...l.days[key][id]].sort((a, b) => power(b) - power(a))[0] }));

/** „čučanj 60x8”, „sklekovi 3x15” (tri serije), „zgibovi 10”. null ako vežba nije poznata. */
export function parseSet(text: string, l: Log): { move: Move; sets: Set[] } | null {
  const m = plain(text).trim().match(/^(.+?)\s+(\d{1,3}(?:[.,]\d{1,2})?)\s*(kg)?(?:\s*[x×*]\s*(\d{1,3}))?$/); if (!m) return null;
  const said = m[1].trim(), fits = (q: Move) => [q.name, tr(q.name)].map(n => plain(n)).some(n => n === said || (said.length > 3 && n.startsWith(said))), move = allMoves(l).find(fits); if (!move) return null;
  const a = +m[2].replace(',', '.'), b = m[4] ? +m[4] : undefined;
  if (b === undefined) return move.body && !m[3] && Number.isInteger(a) && a > 0 ? { move, sets: [{ kg: 0, n: a }] } : null;
  if (!b) return null;
  return move.body && !m[3] ? (Number.isInteger(a) && a > 0 && a <= MOST_SETS ? { move, sets: Array.from({ length: a }, () => ({ kg: 0, n: b })) } : null) : { move, sets: [{ kg: a, n: b }] };
}

/** Tempo u sekundama po kilometru. */
export const tempo = (r: Pick<Run, 'km' | 'min'>) => Math.round((r.min * 60) / r.km);
export const sayTempo = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')} /km`;
export const addRun = (l: Log, r: Run): Log => ({ ...l, runs: [...(l.runs ?? []).filter(q => q.id !== r.id), r].sort((a, b) => a.d.localeCompare(b.d)).slice(-KEEP).map((q, i, l) => (q.path && i < l.length - PATHS ? { ...q, path: undefined } : q)) });
export const dropRun = (l: Log, id: string): Log => ({ ...l, runs: (l.runs ?? []).filter(q => q.id !== id) });
/** Najbrže trčanje od bar jednog kilometra i najduže. */
export function bestRuns(l: Log): { fast: Run; far: Run } | null { const all = l.runs ?? [], long = all.filter(r => r.km >= 1); if (!long.length) return null; return { fast: long.reduce((a, b) => (tempo(b) < tempo(a) ? b : a)), far: long.reduce((a, b) => (b.km > a.km ? b : a)) }; }
export const weekKm = (l: Log, now: Date) => { const from = dayKey(addDays(now, -((now.getDay() + 6) % 7))); return Math.round((l.runs ?? []).filter(r => r.d >= from && r.d <= dayKey(now)).reduce((a, r) => a + r.km, 0) * 10) / 10; };
/** „trčanje 5 km 27 min”, „trčao sam 5,2 km za 27:30”. */
export function parseRun(text: string): { km: number; min: number } | null {
  const m = plain(text).trim().match(/^(?:trcanje|trcao|trcala|run|ran|running|laufen|gelaufen|futas|futottam)(?: sam| bin)?\s+(\d{1,3}(?:[.,]\d{1,2})?)\s*km(?:\s*(?:za|in|u|alatt))?\s+(\d{1,3})(?::(\d{2}))?\s*(?:min\w*)?$/); if (!m) return null;
  const km = +m[1].replace(',', '.'), min = +m[2] + (m[3] ? +m[3] / 60 : 0); return km > 0 && min > 0 && (min * 60) / km >= 120 ? { km, min: Math.round(min * 100) / 100 } : null;
}
