// Godišnji odmor i praznici: koliko je dana ostalo i kako da se spoje. Čista logika, ostaje na telefonu.
import { addDays, atTime, type CalEvent, dayKey, pad } from './brief.ts';
import { tr } from './i18n.ts';

export type Land = 'RS' | 'HR' | 'SI' | 'HU' | 'DE' | 'AT' | '';
export const LANDS: [Land, string][] = [['RS', 'Srbija'], ['HR', 'Hrvatska'], ['SI', 'Slovenija'], ['HU', 'Mađarska'], ['DE', 'Nemačka'], ['AT', 'Austrija'], ['', 'Druga zemlja']];
export type Own = { date: string; name: string };
export type Away = { id: string; from: string; to: string };
export type Leave = { land: Land | null; /** Dana godišnjeg odmora u godini. */ days: number; /** Subota je radni dan. */ sat?: boolean; list: Away[]; /** Slava, kolektivni odmor i praznici koji nisu u spisku. */ own: Own[] };
export const ODMOR = 'odmor', NO_LEAVE: Leave = { land: null, days: 20, list: [], own: [] };

const at = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const shift = (k: string, n: number) => { const d = at(k); return dayKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)); };
/** Uskrs: zapadni po gregorijanskom, pravoslavni po julijanskom računu, pomeren za 13 dana do 2099. */
export function easter(y: number, east: boolean): string {
  if (east) { const a = y % 4, b = y % 7, c = y % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7, m = Math.floor((d + e + 114) / 31); return dayKey(new Date(y, m - 1, ((d + e + 114) % 31) + 1 + 13)); }
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, n = Math.floor((a + 11 * h + 22 * l) / 451), q = h + l - 7 * n + 114;
  return dayKey(new Date(y, Math.floor(q / 31) - 1, (q % 31) + 1));
}
/** [dan, naziv]. Broj je razmak od Uskrsa, a zvezdica znači da se u nedelju prenosi na prvi naredni radni dan. */
const DAYS: Record<Exclude<Land, ''>, [string | number, string][]> = {
  RS: [['01-01*', 'Nova godina'], ['01-02*', 'Nova godina'], ['01-07', 'Božić'], ['02-15*', 'Dan državnosti'], ['02-16*', 'Dan državnosti'], [-2, 'Veliki petak'], [0, 'Uskrs'], [1, 'Uskršnji ponedeljak'], ['05-01*', 'Praznik rada'], ['05-02*', 'Praznik rada'], ['11-11*', 'Dan primirja']],
  HR: [['01-01', 'Nova godina'], ['01-06', 'Sveta tri kralja'], [0, 'Uskrs'], [1, 'Uskršnji ponedeljak'], ['05-01', 'Praznik rada'], ['05-30', 'Dan državnosti'], [60, 'Telovo'], ['06-22', 'Dan antifašističke borbe'], ['08-05', 'Dan pobede'], ['08-15', 'Velika Gospa'], ['11-01', 'Svi sveti'], ['11-18', 'Dan sećanja'], ['12-25', 'Božić'], ['12-26', 'Drugi dan Božića']],
  SI: [['01-01', 'Nova godina'], ['01-02', 'Nova godina'], ['02-08', 'Prešernov dan'], [0, 'Uskrs'], [1, 'Uskršnji ponedeljak'], ['04-27', 'Dan otpora'], ['05-01', 'Praznik rada'], ['05-02', 'Praznik rada'], ['06-25', 'Dan državnosti'], ['08-15', 'Velika Gospa'], ['10-31', 'Dan reformacije'], ['11-01', 'Svi sveti'], ['12-25', 'Božić'], ['12-26', 'Dan samostalnosti']],
  HU: [['01-01', 'Nova godina'], ['03-15', 'Nacionalni praznik'], [-2, 'Veliki petak'], [0, 'Uskrs'], [1, 'Uskršnji ponedeljak'], ['05-01', 'Praznik rada'], [50, 'Drugi dan Duhova'], ['08-20', 'Nacionalni praznik'], ['10-23', 'Nacionalni praznik'], ['11-01', 'Svi sveti'], ['12-24', 'Badnje veče'], ['12-25', 'Božić'], ['12-26', 'Drugi dan Božića']],
  DE: [['01-01', 'Nova godina'], [-2, 'Veliki petak'], [1, 'Uskršnji ponedeljak'], ['05-01', 'Praznik rada'], [39, 'Spasovdan'], [50, 'Drugi dan Duhova'], ['10-03', 'Dan nemačkog jedinstva'], ['12-25', 'Božić'], ['12-26', 'Drugi dan Božića']],
  AT: [['01-01', 'Nova godina'], ['01-06', 'Sveta tri kralja'], [1, 'Uskršnji ponedeljak'], ['05-01', 'Praznik rada'], [39, 'Spasovdan'], [50, 'Drugi dan Duhova'], [60, 'Telovo'], ['08-15', 'Velika Gospa'], ['10-26', 'Nacionalni praznik'], ['11-01', 'Svi sveti'], ['12-08', 'Bezgrešno začeće'], ['12-25', 'Božić'], ['12-26', 'Drugi dan Božića']],
};
const cache = new Map<string, Own[]>();
export function holidays(land: Land | null, y: number): Own[] {
  if (!land) return []; const id = `${land}${y}`, had = cache.get(id); if (had) return had;
  const sunday = easter(y, land === 'RS'), out = new Map<string, string>(), moved: string[] = [];
  for (const [d, name] of DAYS[land]) { const date = typeof d === 'number' ? shift(sunday, d) : `${y}-${d.slice(0, 5)}`; if (!out.has(date)) out.set(date, name); if (typeof d === 'string' && d.endsWith('*') && at(date).getDay() === 0) moved.push(date); }
  // Prvi naredni dan koji nije već praznik. Kad se Praznik rada i Uskrs poklope, to ume da bude i utorak.
  for (const from of moved) { let k = shift(from, 1); while (out.has(k)) k = shift(k, 1); out.set(k, out.get(from) === 'Uskrs' ? 'Praznik rada' : out.get(from)!); }
  const l = [...out].map(([date, name]) => ({ date, name })).sort((a, b) => a.date.localeCompare(b.date)); cache.set(id, l); return l;
}
export const holidayOn = (v: Leave, k: string): string | null => v.own.find(q => q.date === k)?.name ?? (n => (n ? tr(n) : null))(holidays(v.land, +k.slice(0, 4)).find(q => q.date === k)?.name);
/** Dan koji ne troši godišnji odmor. */
export const isFree = (v: Leave, k: string) => { const d = at(k).getDay(); return d === 0 || (d === 6 && !v.sat) || holidayOn(v, k) !== null; };
export const range = (from: string, to: string): string[] => { const out: string[] = []; for (let k = from; k <= to && out.length < 400; k = shift(k, 1)) out.push(k); return out; };
export const cost = (v: Leave, from: string, to: string) => range(from, to).filter(k => !isFree(v, k)).length;
const taken = (v: Leave) => new Set(v.list.flatMap(a => range(a.from, a.to)));
export const used = (v: Leave, y: number) => [...taken(v)].filter(k => +k.slice(0, 4) === y && !isFree(v, k)).length;
export const left = (v: Leave, y: number) => v.days - used(v, y);
/** Ceo niz slobodnih dana u koji ulazi ovaj odmor, sa vikendima i praznicima oko njega. */
export function whole(v: Leave, from: string, to: string): { from: string; to: string; n: number } {
  const t = taken(v), free = (k: string) => isFree(v, k) || t.has(k); let a = from, b = to; while (free(shift(a, -1)) && a > shift(from, -60)) a = shift(a, -1); while (free(shift(b, 1)) && b < shift(to, 60)) b = shift(b, 1); return { from: a, to: b, n: range(a, b).length };
}
export type Bridge = { from: string; to: string; /** Dana odmora koje troši. */ cost: number; /** Slobodnih dana zaredom. */ n: number; whole: { from: string; to: string }; why: string };
/** Gde se sa malo dana dobija mnogo: samo oko praznika koji pada u radni dan, najbolje prvo po isplativosti, pa složeno po datumu. */
export function bridges(v: Leave, now: Date, /** Koliko dana odmora sme da potroši. */ sizes: number[] = [1], most = 6, span = 365): Bridge[] {
  const t = taken(v), first = shift(dayKey(now), 1), days = range(first, shift(first, span)), all: Bridge[] = [], work = (k: string) => !isFree(v, k) && !t.has(k), budget = (y: number) => left(v, y);
  for (const k of days) { if (!work(k)) continue;
    for (const max of sizes) { let to = k, spent = 0, last = k; while (spent < max) { if (work(to)) { spent++; last = to; } if (spent < max) to = shift(to, 1); if (range(k, to).length > 20) break; }
      if (spent < max) continue; const w = whole({ ...v, list: [...v.list, { id: '', from: k, to: last }] }, k, last), name = range(w.from, w.to).filter(q => ![0, ...(v.sat ? [] : [6])].includes(at(q).getDay())).map(q => holidayOn(v, q)).find(Boolean);
      if (name && w.n / spent >= 2.25 && w.n >= 4 && spent <= budget(+k.slice(0, 4))) all.push({ from: k, to: last, cost: spent, n: w.n, whole: w, why: name }); } }
  const out: Bridge[] = []; for (const b of all.sort((a, c) => c.n / c.cost - a.n / a.cost || c.n - a.n || a.from.localeCompare(c.from))) if (out.length < most && !out.some(q => q.whole.from <= b.whole.to && q.whole.to >= b.whole.from)) out.push(b);
  return out.sort((a, b) => a.from.localeCompare(b.from));
}
/** Novi odmor. Preklapanje sa upisanim se spaja u jedan. */
export function book(v: Leave, a: Away): Leave { const hit = v.list.filter(q => q.from <= shift(a.to, 1) && q.to >= shift(a.from, -1)), all = [...hit, a]; return { ...v, list: [...v.list.filter(q => !hit.includes(q)), { id: a.id, from: all.map(q => q.from).sort()[0], to: all.map(q => q.to).sort().at(-1)! }].sort((x, y) => x.from.localeCompare(y.from)).slice(-60) }; }
export const nextAway = (v: Leave, now: Date): Away | undefined => v.list.filter(q => q.to >= dayKey(now)).sort((a, b) => a.from.localeCompare(b.from))[0];
/** Praznici i svoji slobodni dani od danas, redom. */
export function ahead(v: Leave, now: Date, n = 8): Own[] { const k = dayKey(now), y = +k.slice(0, 4); return [...[y, y + 1].flatMap(q => holidays(v.land, q)).filter(q => !v.own.some(o => o.date === q.date)).map(q => ({ ...q, name: tr(q.name) })), ...v.own].filter(q => q.date >= k).sort((a, b) => a.date.localeCompare(b.date)).slice(0, n); }
/** Praznici i odmor kao celodnevni događaji, pa ih vide i widgeti i jutarnji pregled. */
export const leaveEvents = (v: Leave, now: Date, days = 9): CalEvent[] => { if (v.land === null && !v.own.length && !v.list.length) return []; const t = taken(v); return Array.from({ length: days }, (_, i) => dayKey(addDays(now, i))).flatMap(k => { const title = holidayOn(v, k) ?? (t.has(k) ? tr('Godišnji odmor') : ''), start = atTime(k, '00:00'); return title ? [{ id: `odm-${k}`, title, start, end: addDays(new Date(start), 1).getTime(), allDay: true }] : []; }); };
/** „19.12. slava” ili „slava 19. decembra”, kad je datum već nađen. */
export const ownDay = (v: Leave, o: Own): Leave => ({ ...v, own: [...v.own.filter(q => q.date !== o.date), { date: o.date, name: o.name.trim().slice(0, 60) }].sort((a, b) => a.date.localeCompare(b.date)).slice(-60) });
export const keyFor = (d: number, m: number, year: number | undefined, now: Date) => { const k = `${year ?? now.getFullYear()}-${pad(m)}-${pad(d)}`; return year || k >= dayKey(now) ? k : `${now.getFullYear() + 1}-${pad(m)}-${pad(d)}`; };
