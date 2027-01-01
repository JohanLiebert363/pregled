// Usklađivanje spiskova između telefona. Čista logika: šta je novo ovde, šta je novo na serveru i ko pobeđuje.
// `base` je ono što su telefon i server poslednji put imali isto. Po njemu se zna ko je šta promenio.
export type Item = { id: string };
export type Remote = { vrsta: string; id: string; podaci: Record<string, unknown>; obrisano: boolean; izmenjeno: string };
export type Base = Record<string, string>;
export type Push = { vrsta: string; id: string; podaci: object; obrisano: boolean };
/** Spisak na telefonu i vrsta reda na serveru. */
export const KINDS = [['tasks', 'obaveza'], ['datumi', 'datum'], ['kupovina', 'kupovina'], ['navike', 'navika'], ['racuni', 'racun'], ['ljudi', 'covek']] as const;
/** Server ne prima veću stavku, a jedna takva bi zaustavila i sve ostale. */
// Server prima najviše 8000 bajtova po stavci. Meri se tekst kako ga baza zapiše: naša slova su po dva bajta, a posle svakog zareza i dvotačke stoji razmak.
const MAX = 7800;
export function weight(v: unknown): number { let n = 0; for (const c of JSON.stringify(v)) { const p = c.codePointAt(0)!; n += p < 0x80 ? (c === ',' || c === ':' ? 2 : 1) : p < 0x800 ? 2 : p < 0x10000 ? 3 : 4; } return n; }
const OK = /^[A-Za-z0-9._-]{1,60}$/;

/** Kratak otisak sadržaja, isti bez obzira na redosled polja. */
export function print(v: unknown): string {
  const flat = (x: unknown): unknown => Array.isArray(x) ? x.map(flat) : x && typeof x === 'object' ? Object.entries(x).filter(([, y]) => y !== undefined).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, y]) => [k, flat(y)]) : x;
  const s = JSON.stringify(flat(v)); let a = 5381, b = 52711;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = (a * 33) ^ c; b = (b * 31) ^ c; }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36) + s.length.toString(36);
}
// Red sa servera je pisao ovaj isti korisnik, ali možda starijom ili novijom verzijom. Prolazi samo ono što ekran ume da prikaže.
const text = (v: unknown, max = 200) => typeof v === 'string' && v.length <= max, date = (v: unknown) => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v);
const rule = (v: unknown) => { const r = v as { u?: unknown; n?: unknown } | null; return !!r && typeof r === 'object' && ['n', 'm', 'd'].includes(String(r.u)) && Number.isInteger(r.n) && (r.n as number) >= 1 && (r.n as number) <= 90; };
const SHAPE: Record<string, (d: Record<string, unknown>) => boolean> = {
  obaveza: d => text(d.title, 500) && (d.info === undefined || text(d.info, 4000)) && date(d.date) && typeof d.done === 'boolean' && (d.time === undefined || (typeof d.time === 'string' && /^\d\d:\d\d$/.test(d.time))) && ['every', 'doneOn', 'remind', 'skip'].every(k => d[k] === undefined || Array.isArray(d[k])) && (d.rep === undefined || rule(d.rep)) && (d.posle === undefined || (Number.isInteger(d.posle) && (d.posle as number) >= 1 && (d.posle as number) <= 180)) && ['uporno', 'slozeno'].every(k => d[k] === undefined || typeof d[k] === 'boolean') && (d.poeni === undefined || (Number.isInteger(d.poeni) && (d.poeni as number) >= 1 && (d.poeni as number) <= 100)) && (d.len === undefined || (Number.isInteger(d.len) && (d.len as number) >= 5 && (d.len as number) <= 600)) && ['place', 'note'].every(k => d[k] === undefined || text(d[k], 500)) && (d.steps === undefined || (Array.isArray(d.steps) && d.steps.length <= 50 && d.steps.every(s => !!s && text(s.t, 200) && (s.on === undefined || date(s.on))))),
  datum: d => text(d.title, 500) && typeof d.md === 'string' && /^\d\d-\d\d$/.test(d.md) && typeof d.yearly === 'boolean', kupovina: d => text(d.title, 500) && typeof d.done === 'boolean',
  navika: d => text(d.title) && Array.isArray(d.days) && d.days.every(date) && (d.goal === undefined || (typeof d.goal === 'number' && d.goal >= 1 && d.goal <= 7)) && (d.need === undefined || (typeof d.need === 'number' && d.need > 0)) && (d.on === undefined || (Array.isArray(d.on) && d.on.every(n => typeof n === 'number'))) && (d.at === undefined || /^([01]\d|2[0-3]):[0-5]\d$/.test(String(d.at))), racun: d => text(d.title) && date(d.due) && text(d.cur, 3) && typeof d.day === 'number' && ['mesec', 'godina', 'jednom'].includes(String(d.every)) && (d.amount === undefined || typeof d.amount === 'number'),
  covek: d => text(d.name) && typeof d.every === 'number' && typeof d.last === 'number',
};
/** Red upisan u isto vreme ume da postane vidljiv tek posle nas, pa se poslednja dva minuta čitaju ponovo. */
const LAP = 120e3;
/** Odakle se čita. `calm` je vreme do kog je sve sigurno već preuzeto, pa se mirni spiskovi ne preuzimaju svakog minuta iznova. */
export const pullFrom = (since: string, calm = ''): string => { if (!since) return '1970-01-01T00:00:00Z'; const lap = Date.parse(since) - LAP; return calm && Date.parse(calm) >= lap ? calm : new Date(lap).toISOString(); };
/** `seen` je kad je `since` prvi put viđen. Čitanje koje je počelo dovoljno posle toga videlo je i redove koji su kasnili. */
export const calmNow = (since: string, calm: string | undefined, seen: { since: string; at: number } | null, started: number): string => (since && seen?.since === since && started - seen.at >= LAP ? since : calm ?? '');
/** Unosi promene sa servera u spisak. Ono što je u međuvremenu menjano i ovde ostaje kako je ovde, pa ide na server. */
export function merge<T extends Item>(list: T[], base: Base, kind: string, rows: Remote[]): { list: T[]; base: Base } {
  const next = { ...base }, out = new Map(list.map(x => [x.id, x])); let moved = false;
  for (const r of rows) {
    if (r.vrsta !== kind || !OK.test(r.id)) continue;
    const mine = out.get(r.id), here = mine && print(mine), touched = here !== base[r.id];
    if (r.obrisano) { if (!mine) delete next[r.id]; else if (!touched) { out.delete(r.id); delete next[r.id]; moved = true; } continue; }
    const v = { ...r.podaci, id: r.id } as unknown as T; if (!SHAPE[kind]?.(v as unknown as Record<string, unknown>)) continue;
    const there = print(v);
    if (here === there) next[r.id] = there; else if (!touched) { out.set(r.id, v); next[r.id] = there; moved = true; }
  }
  return { list: moved ? [...out.values()] : list, base: next };
}
/** Šta server još nema, i osnova posle slanja. */
export function pending(list: Item[], base: Base, kind: string): { rows: Push[]; base: Base } {
  const rows: Push[] = [], next: Base = {};
  for (const x of list) { if (!OK.test(x.id)) continue; const { id, ...podaci } = x, p = print(x);
    if (base[id] !== p && weight(podaci) > MAX) { next[id] = base[id] ?? ''; continue; } // nije poslata, pa se i ne pamti kao poslata
    next[id] = p; if (base[id] !== p) rows.push({ vrsta: kind, id, podaci, obrisano: false }); }
  for (const id of Object.keys(base)) if (next[id] === undefined) rows.push({ vrsta: kind, id, podaci: {}, obrisano: true });
  return { rows, base: next };
}
