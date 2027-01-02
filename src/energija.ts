// Energija: koliko je danas ima, od 0 do 100, i dan skrojen prema tome. Zakazano se ne dira, a sve ostalo sme da pređe na sledeće dane. Ostaje na telefonu.
import { plain } from './assistant.ts';
import { addDays, atTime, dayKey, type Task } from './brief.ts';
import { expand, repeating } from './repeat.ts';
import { lengthOf } from './slozi.ts';

export type Energy = { days: Record<string, number> };
export const ENERGIJA = 'energija', NO_ENERGY: Energy = { days: {} }, LOW = 25, HALF = 60;
const KEEP = 60, AHEAD = 4;
export const energyOn = (e: Energy, now: Date): number | undefined => e.days[dayKey(now)];
export function setEnergy(e: Energy, n: number, now: Date): Energy {
  const k = dayKey(now), from = dayKey(addDays(now, -KEEP)); return { days: { ...Object.fromEntries(Object.entries(e.days).filter(([d]) => d >= from)), [k]: Math.round(Math.max(0, Math.min(100, n))) } };
}
export const levelOf = (n: number): 'malo' | 'pola' | 'puno' => (n <= LOW ? 'malo' : n <= HALF ? 'pola' : 'puno');
export const LEVEL = { malo: 'Malo snage. Dve stvari, pa odmor.', pola: 'Pola dana. Ostaje ono što je važno.', puno: 'Pun dan. Sve staje.' } as const;
export type Lighter = { /** Ostaje za danas. */ keep: Task[]; /** Predlog šta ide na drugi dan i na koji. */ move: { task: Task; to: string }[] };
/** `top` su tri najvažnije, one uvek ostaju. Pomera se samo ono što nema vreme ili ga je upisalo „Složi mi dan”, najduže prvo, u dan sa najmanje obaveza. */
export function lighten(stored: Task[], n: number, top: string[], now: Date): Lighter {
  const today = dayKey(now), open = expand(stored, now).filter(t => !t.done && (t.date === today || t.date < today)), level = levelOf(n), most = level === 'malo' ? 2 : level === 'pola' ? Math.max(2, Math.ceil(open.length / 2)) : open.length;
  const loose = (t: Task) => (!t.time || !!t.slozeno) && !repeating(t) && !t.id.includes('@') && !top.includes(t.id), order = open.filter(loose).sort((a, b) => lengthOf(b) - lengthOf(a)), out = new Set(order.slice(0, Math.max(0, open.length - most)).map(t => t.id));
  const load = new Map(Array.from({ length: AHEAD }, (_, i) => { const k = dayKey(addDays(now, i + 1)); return [k, expand(stored, now).filter(t => t.date === k && !t.done).reduce((a, t) => a + lengthOf(t), 0)] as [string, number]; }));
  const move = open.filter(t => out.has(t.id)).map(task => { const to = [...load].sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0]))[0][0]; load.set(to, load.get(to)! + lengthOf(task)); return { task, to }; });
  return { keep: open.filter(t => !out.has(t.id)), move };
}
export function shiftDays(tasks: Task[], move: Lighter['move']): Task[] {
  const to = new Map(move.map(m => [m.task.id, m.to])); return tasks.map(t => { const d = to.get(t.id); if (!d) return t; const { slozeno, ...rest } = t; if (!slozeno) return { ...rest, date: d }; const { time, ...free } = rest; return { ...free, date: d }; });
}
const TIRED = /^(?:(?:bas |jako |mnogo |danas |malo )*(?:sam )?(?:umoran|umorna|iscrpljen|iscrpljena|bez snage|nemam snage|nemam energije)(?: sam)?(?: danas)?|(?:i'?m |i am |so |very )*(?:tired|exhausted)|(?:ich bin )?(?:sehr )?(?:mude|erschopft)|(?:nagyon )?(?:faradt|kimerult)(?: vagyok)?)$/, FULL = /^(?:(?:bas |danas )*(?:sam )?(?:odmoran|odmorna|naspavan|naspavana)(?: sam)?(?: danas)?|(?:pun|puna) (?:sam )?(?:energije|snage)|(?:i'?m )?full of energy|voller energie|tele vagyok energiaval)$/;
/** „umoran sam” → 20, „puna sam energije” → 90. null ako nije o tome. */
export const feel = (text: string): number | null => { const s = plain(text).replace(/[.!]+$/, '').trim(); return TIRED.test(s) ? 20 : FULL.test(s) ? 90 : null; };

/** Koliko se spava ako se legne u `bed` (minuti od ponoći, preko 1440 je posle ponoći), a ustaje `ready` minuta pre prve obaveze. Bez obaveze se ustaje u 8. */
export function night(tasks: Task[], events: { start: number; allDay: boolean }[], bed: number, now: Date, ready = 60): { wake: number; sleep: number; first: number | null } {
  const k = dayKey(addDays(now, 1)), base = atTime(dayKey(now), '00:00'), starts = [...tasks.filter(t => t.date === k && !t.done && t.time).map(t => atTime(k, t.time!)), ...events.filter(e => !e.allDay && dayKey(new Date(e.start)) === k).map(e => e.start)];
  const first = starts.length ? Math.min(...starts) : null, usual = atTime(k, '08:00'), wake = first === null ? usual : Math.min(usual, first - ready * 60e3), inBed = base + bed * 60e3; return { wake, sleep: Math.max(0, Math.round((wake - inBed) / 60e3)), first };
}
