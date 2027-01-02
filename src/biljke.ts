// Biljke u kući: kad se koja zaliva, leti češće nego zimi. Čista logika, samo na telefonu.
import { plain } from './assistant.ts';
import { addDays, atTime, dayKey } from './brief.ts';

export type Plant = { id: string; name: string; /** Na koliko dana od aprila do septembra, i od oktobra do marta. */ warm: number; cold: number; log: string[]; /** Zemlja je još bila vlažna, pa se čeka do ovog dana. */ later?: string; /** Prihrana jednom mesečno od marta do septembra. */ feed?: boolean; fed?: string };
export type Plants = { list: Plant[] };
export const BILJKE = 'biljke', NO_PLANTS: Plants = { list: [] }, MOST_PLANTS = 60, STEPS = [1, 2, 3, 5, 7, 10, 14, 21, 30, 45] as const;
/** Uobičajen razmak. Tačan zavisi od saksije i svetla, pa se menja dodirom. */
export const KNOWN: [string, number, number][] = [['Fikus', 7, 14], ['Orhideja', 7, 10], ['Monstera', 7, 14], ['Spatifil', 5, 10], ['Sansevierija', 14, 30], ['Aloja', 14, 30], ['Kaktus', 21, 45], ['Zamija', 14, 30], ['Bosiljak', 2, 3], ['Muškatla', 3, 14], ['Ruža', 3, 10], ['Paradajz', 1, 3]];
const gap = (a: string, b: string) => Math.round((atTime(b, '12:00') - atTime(a, '12:00')) / 864e5), plus = (k: string, n: number) => dayKey(addDays(new Date(atTime(k, '12:00')), n)), month = (k: string) => +k.slice(5, 7);
export const isWarm = (k: string) => month(k) >= 4 && month(k) <= 9;
export const everyOn = (p: Plant, k: string) => (isWarm(k) ? p.warm : p.cold);
/** Sledeći dan za zalivanje. Nova biljka je na redu odmah. */
export function dueDay(p: Plant, now: Date): string { const last = p.log.at(-1); if (!last) return p.later ?? dayKey(now); const d = plus(last, everyOn(p, last)); return p.later && p.later > d ? p.later : d; }
export const leftDays = (p: Plant, now: Date) => gap(dayKey(now), dueDay(p, now));
export const byThirst = (v: Plants, now: Date) => v.list.map(p => ({ p, left: leftDays(p, now) })).sort((a, b) => a.left - b.left || a.p.name.localeCompare(b.p.name));
export const thirsty = (v: Plants, now: Date) => byThirst(v, now).filter(q => q.left <= 0).map(q => q.p);
/** Zaliveno danas, za jednu ili više njih. Drugi dodir istog dana ne upisuje dvaput. */
export const water = (v: Plants, ids: string[], day: string): Plants => ({ list: v.list.map(p => { if (!ids.includes(p.id)) return p; const { later: _, ...q } = p; return { ...q, log: p.log.includes(day) ? p.log : [...p.log, day].sort().slice(-100) }; }) });
/** Zemlja je još vlažna: pitaj ponovo za dva dana. */
export const wait = (v: Plants, id: string, now: Date, n = 2): Plants => ({ list: v.list.map(p => (p.id === id ? { ...p, later: dayKey(addDays(now, n)) } : p)) });
export const toFeed = (p: Plant, now: Date) => { const k = dayKey(now); return !!p.feed && month(k) >= 3 && month(k) <= 9 && (!p.fed || gap(p.fed, k) >= 30); };
/** Na koliko se dana stvarno zaliva, kad ima bar tri razmaka u istom delu godine. */
export function real(p: Plant, now: Date): number | null { const w = isWarm(dayKey(now)), g = p.log.slice(1).map((d, i) => [p.log[i], gap(p.log[i], d)] as const).filter(([d, n]) => isWarm(d) === w && n < 90).slice(-5).map(q => q[1]); return g.length < 3 ? null : Math.round(g.reduce((a, b) => a + b, 0) / g.length); }
export function addPlant(v: Plants, name: string, id: string): Plants | null { const t = name.trim().slice(0, 40); if (!t || v.list.length >= MOST_PLANTS) return null; const k = KNOWN.find(([n]) => plain(n) === plain(t).split(' ')[0]); return { list: [...v.list, { id, name: t[0].toUpperCase() + t.slice(1), warm: k?.[1] ?? 7, cold: k?.[2] ?? 14, log: [] }] }; }
/** „Zalila sam fikus”, „biljke su zalivene”. Bez imena znači sve koje su na redu. */
export function saidWater(text: string, v: { id: string; name: string }[]): string[] | 'sve' | null {
  const q = plain(text).trim().replace(/[.!]+$/, ''), m = q.match(/^(?:(?:danas )?(?:zali(?:o|la)(?: sam)?|zaliven[aoei]?(?: (?:je|su))?)|(?:i )?watered|ich habe (?=.*gegossen)|megontoztem)\s*(.*)$/) ?? q.match(/^()biljke (?:su )?zalivene$/); if (!m || !v.length || /\?/.test(text)) return null;
  const rest = m[1].replace(/\b(?:the|my|sve|all|moje?|die|meine|gegossen|a|az)\b/g, ' ').trim(); if (!rest || /^(?:biljk[eu]|cvec[ea]|plants?|flowers?|pflanzen|blumen|viragok(?:at)?|novenyek(?:et)?)$/.test(rest)) return 'sve';
  const words = rest.split(/[^a-z0-9]+/).filter(w => w.length > 2), hit = v.filter(p => plain(p.name).split(/[^a-z0-9]+/).some(n => { const stem = n.replace(/[aeiou]$/, ''); return stem.length > 2 && words.some(w => w.startsWith(stem) && Math.abs(w.length - n.length) <= 2); })); return hit.length ? hit.map(p => p.id) : null;
}
