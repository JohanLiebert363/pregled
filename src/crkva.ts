// Crkveni kalendar: praznici, slave i postovi, računaju se na telefonu za svaku godinu. Čista logika.
import { dayKey } from './brief.ts';
import { tr } from './i18n.ts';
import { easter, shift } from './odmor.ts';

/** istok: pravoslavni, zapad: katolički. */
export type Side = 'istok' | 'zapad';
export type Church = { side: Side | null; /** Krsna slava, naziv praznika. */ slava?: string };
export const CRKVA = 'crkva', NO_CHURCH: Church = { side: null };
/** [dan ili razmak od Uskrsa, naziv, crveno slovo]. */
type F = [string | number, string, boolean?];
const EAST: F[] = [['01-06', 'Badnji dan', true], ['01-07', 'Božić', true], ['01-08', 'Sabor Presvete Bogorodice', true], ['01-09', 'Stevanjdan', true], ['01-14', 'Mali Božić', true], ['01-19', 'Bogojavljenje', true], ['01-20', 'Jovanjdan', true], ['01-27', 'Savindan', true], ['02-12', 'Sveta tri jerarha'], ['02-14', 'Sveti Trifun'], ['02-15', 'Sretenje', true], ['03-22', 'Mladenci'], ['04-07', 'Blagovesti', true], ['05-06', 'Đurđevdan', true], ['05-08', 'Markovdan'], ['05-12', 'Sveti Vasilije Ostroški', true], ['05-24', 'Ćirilo i Metodije', true], ['06-03', 'Car Konstantin i carica Jelena', true], ['06-28', 'Vidovdan', true], ['07-07', 'Ivanjdan', true], ['07-12', 'Petrovdan', true], ['07-14', 'Sveti Vrači, letnji'], ['07-21', 'Prokopije'], ['07-26', 'Sabor Arhangela Gavrila'], ['07-30', 'Ognjena Marija'], ['08-02', 'Ilindan', true], ['08-04', 'Blaga Marija'], ['08-09', 'Sveti Pantelejmon'], ['08-19', 'Preobraženje', true], ['08-28', 'Velika Gospojina', true], ['09-11', 'Usekovanje glave Svetog Jovana', true], ['09-21', 'Mala Gospojina', true], ['09-27', 'Krstovdan', true], ['10-12', 'Miholjdan'], ['10-14', 'Pokrov Presvete Bogorodice'], ['10-19', 'Tomindan'], ['10-20', 'Srđevdan'], ['10-27', 'Sveta Petka', true], ['10-31', 'Lučindan'], ['11-08', 'Mitrovdan', true], ['11-14', 'Sveti Vrači'], ['11-16', 'Đurđic', true], ['11-21', 'Aranđelovdan', true], ['11-24', 'Sveti Mrata'], ['12-04', 'Vavedenje', true], ['12-13', 'Andrejevdan'], ['12-17', 'Varindan'], ['12-19', 'Nikoljdan', true],
  [-57, 'Zadušnice'], [-56, 'Mesne poklade'], [-49, 'Bele poklade'], [-48, 'Čisti ponedeljak'], [-8, 'Vrbica'], [-7, 'Cveti', true], [-3, 'Veliki četvrtak'], [-2, 'Veliki petak', true], [-1, 'Velika subota'], [0, 'Uskrs', true], [1, 'Uskršnji ponedeljak', true], [2, 'Uskršnji utorak', true], [39, 'Spasovdan', true], [48, 'Zadušnice'], [49, 'Duhovi', true], [50, 'Duhovski ponedeljak', true], [51, 'Duhovski utorak', true]];
const WEST: F[] = [['01-06', 'Sveta tri kralja', true], ['02-02', 'Svećnica'], ['02-03', 'Sveti Blaž'], ['03-19', 'Sveti Josip'], ['03-25', 'Blagovest'], ['04-25', 'Sveti Marko'], ['06-13', 'Sveti Antun'], ['06-24', 'Sveti Ivan Krstitelj'], ['06-29', 'Sveti Petar i Pavle'], ['07-26', 'Sveta Ana'], ['08-15', 'Velika Gospa', true], ['09-08', 'Mala Gospa'], ['09-29', 'Sveti Mihovil'], ['10-04', 'Sveti Franjo'], ['11-01', 'Svi sveti', true], ['11-02', 'Dušni dan'], ['11-11', 'Martinje'], ['12-06', 'Sveti Nikola'], ['12-08', 'Bezgrešno začeće', true], ['12-13', 'Sveta Lucija'], ['12-24', 'Badnjak'], ['12-25', 'Božić', true], ['12-26', 'Sveti Stjepan', true],
  [-46, 'Pepelnica'], [-7, 'Cvetnica'], [-3, 'Veliki četvrtak'], [-2, 'Veliki petak'], [-1, 'Velika subota'], [0, 'Uskrs', true], [1, 'Uskršnji ponedeljak', true], [39, 'Uzašašće'], [49, 'Duhovi', true], [50, 'Duhovski ponedeljak'], [60, 'Telovo', true]];
const dow = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d).getDay(); };
/** Dan u nedelji `w` koji je poslednji pre datuma `k`, pa još `more` nedelja ranije. */
const before = (k: string, w: number, more = 0) => { let q = shift(k, -1); while (dow(q) !== w) q = shift(q, -1); return shift(q, -7 * more); };
export type Feast = { date: string; name: string; red: boolean };
const cache = new Map<string, Feast[]>();
export function feasts(side: Side, y: number): Feast[] {
  const id = `${side}${y}`, had = cache.get(id); if (had) return had;
  const e = easter(y, side === 'istok'), l = (side === 'istok' ? EAST : WEST).map(([d, name, red]): Feast => ({ date: typeof d === 'number' ? shift(e, d) : `${y}-${d}`, name, red: !!red })), put = (date: string, name: string) => l.push({ date, name, red: false });
  // Božić je u januaru, pa Detinjci, Materice i Oci za narednu godinu mogu da padnu i u ovu.
  if (side === 'istok') { for (const c of [`${y}-01-07`, `${y + 1}-01-07`]) for (const [n, name] of [[2, 'Detinjci'], [1, 'Materice'], [0, 'Oci']] as const) { const k = before(c, 0, n); if (+k.slice(0, 4) === y) put(k, name); } put(before(`${y}-10-12`, 6), 'Zadušnice'); put(before(`${y}-11-08`, 6), 'Zadušnice'); }
  else for (const [n, name] of [[3, 'Prva nedelja Adventa'], [2, 'Druga nedelja Adventa'], [1, 'Treća nedelja Adventa'], [0, 'Četvrta nedelja Adventa']] as const) put(before(`${y}-12-25`, 0, n), name);
  l.sort((a, b) => a.date.localeCompare(b.date) || +b.red - +a.red); cache.set(id, l); return l;
}
export const on = (side: Side, k: string) => feasts(side, +k.slice(0, 4)).filter(f => f.date === k);
export const ahead = (side: Side, now: Date, n: number): Feast[] => { const k = dayKey(now), y = now.getFullYear(); return [...feasts(side, y), ...feasts(side, y + 1)].filter(f => f.date >= k).slice(0, n); };
export type Fast = { from: string; to: string; name: string };
export function fasts(side: Side, y: number): Fast[] {
  const e = easter(y, side === 'istok'); if (side === 'zapad') return [{ from: shift(e, -46), to: shift(e, -1), name: 'Korizma' }, { from: before(`${y}-12-25`, 0, 3), to: `${y}-12-24`, name: 'Advent' }];
  const peter = shift(e, 57); return [{ from: shift(e, -48), to: shift(e, -1), name: 'Uskršnji post' }, ...(peter <= `${y}-07-11` ? [{ from: peter, to: `${y}-07-11`, name: 'Petrovski post' }] : []), { from: `${y}-08-14`, to: `${y}-08-27`, name: 'Gospojinski post' }, { from: `${y}-11-28`, to: `${y + 1}-01-06`, name: 'Božićni post' }];
}
/** posno, bez mesa (bela nedelja ili petak u korizmi) ili mrsno, i zašto. */
export type Food = { kind: 'post' | 'bez mesa' | 'mrsno'; why?: string; /** Dozvoljena je riba. */ fish?: boolean };
export function foodOn(side: Side, k: string): Food {
  const y = +k.slice(0, 4), md = k.slice(5), d = dow(k), e = easter(y, side === 'istok'), from = (a: number, b: number) => k >= shift(e, a) && k <= shift(e, b);
  if (side === 'zapad') return k === shift(e, -46) || k === shift(e, -2) ? { kind: 'post', why: 'Post i nemrs' } : d === 5 && from(-46, -1) ? { kind: 'bez mesa', why: 'Petak u korizmi' } : { kind: 'mrsno' };
  const long = [...fasts(side, y - 1), ...fasts(side, y)].find(f => k >= f.from && k <= f.to); if (long) { const fish = k === shift(e, -7) || md === '08-19' || md === '12-04' || (md === '04-07' && !from(-6, -1)); return { kind: 'post', why: long.name, ...(fish && { fish }) }; }
  const one = { '01-18': 'Uoči Bogojavljenja', '09-11': 'Usekovanje glave Svetog Jovana', '09-27': 'Krstovdan' }[md]; if (one) return { kind: 'post', why: one };
  if (from(-55, -49)) return { kind: 'bez mesa', why: 'Bela nedelja' };
  // Trapave sedmice i dva velika praznika: posti se ni sredom ni petkom.
  if ((md >= '01-07' && md <= '01-17') || md === '01-19' || from(-69, -63) || from(1, 7) || from(50, 56)) return { kind: 'mrsno', ...((d === 3 || d === 5) && { why: 'Trapava sedmica' }) };
  return d === 3 || d === 5 ? { kind: 'post', why: d === 3 ? 'Sreda' : 'Petak' } : { kind: 'mrsno' };
}
export const foodText = (f: Food) => [f.kind === 'post' ? tr('Posno') : f.kind === 'bez mesa' ? tr('Bez mesa') : tr('Mrsno'), f.why && tr(f.why)].filter(Boolean).join(', ');
/** Sledeći takav praznik, na primer slava. */
export const nextOf = (side: Side, name: string, now: Date) => ahead(side, now, 400).find(f => f.name === name);
/** Pada svake godine istog dana, pa sme da bude slava. */
export const fixed = (name: string) => EAST.some(f => f[1] === name && typeof f[0] === 'string');
/** Kratak odgovor: naziv ili datum praznika iz pitanja. */
const bare = (s: string) => s.toLowerCase().replace(/đ/g, 'dj').normalize("NFD").replace(/\p{M}/gu, '');
export function findFeast(side: Side, q: string, now: Date): Feast | undefined {
  const said = bare(q).split(/[^\p{L}]+/u).filter(w => w.length > 2), hit = (n: string) => { const w = bare(n).split(/[^\p{L}]+/u).filter(x => x.length > 2), stem = (x: string) => x.replace(/(?:dan|[aeiou])$/, ''); return w.length > 0 && w.every(x => said.some(s => s.startsWith(stem(x)) && Math.abs(s.length - x.length) <= 3)); };
  return ahead(side, now, 400).filter(f => hit(f.name) || hit(tr(f.name)) || (f.name === 'Uskrs' && said.some(s => /^vaskrs/.test(s)))).sort((a, b) => b.name.length - a.name.length || a.date.localeCompare(b.date))[0];
}
