// Pakovanje: spisak za put po broju dana i vrsti puta. Čista logika, samo na telefonu.
import { plain } from './assistant.ts';
import { tr } from './i18n.ts';

export type Thing = { id: string; t: string; /** Grupa, srpski naziv. */ g: string; n?: number; done?: true };
export type Trip = { id: string; name: string; days: number; kinds: Kind[]; items: Thing[] };
export type Trips = { list: Trip[] };
export const PAKOVANJE = 'pakovanje', NO_TRIPS: Trips = { list: [] }, MOST_TRIPS = 20;
export const KINDS = { more: 'More', zima: 'Zima', kisa: 'Kiša', posao: 'Posao', strano: 'Inostranstvo', dete: 'Sa detetom', ljubimac: 'Sa ljubimcem', kamp: 'Kampovanje' } as const;
export type Kind = keyof typeof KINDS;
/** Broj je koliko dana jedna stvar traje. Nula je jedan komad za ceo put. Više od nedelju dana veša se ne nosi. */
type Row = [string, number?];
const ALWAYS: [string, Row[]][] = [
  ['Dokumenta i novac', [['Lična karta'], ['Novac i kartice'], ['Karte i rezervacije'], ['Ključevi']]],
  ['Odeća', [['Donji veš', 1], ['Čarape', 1], ['Majice', 1], ['Pantalone', 3], ['Pidžama'], ['Duks'], ['Udobne cipele']]],
  ['Higijena', [['Četkica i pasta za zube'], ['Dezodorans'], ['Šampon'], ['Lekovi koje koristiš']]],
  ['Tehnika', [['Punjač za telefon'], ['Slušalice'], ['Eksterna baterija']]],
];
const EXTRA: Record<Kind, [string, Row[]][]> = {
  more: [['Odeća', [['Kupaći kostim'], ['Kratke pantalone', 2], ['Papuče'], ['Kapa za sunce']]], ['Higijena', [['Krema za sunce']]], ['Ostalo', [['Peškir za plažu'], ['Naočare za sunce']]]],
  zima: [['Odeća', [['Zimska jakna'], ['Kapa, šal i rukavice'], ['Debele čarape', 2], ['Zimske cipele']]], ['Higijena', [['Balzam za usne']]]],
  kisa: [['Odeća', [['Kabanica'], ['Nepromočive cipele']]], ['Ostalo', [['Kišobran']]]],
  posao: [['Odeća', [['Košulje', 1], ['Svečane cipele']]], ['Tehnika', [['Laptop i punjač']]], ['Dokumenta i novac', [['Vizitke']]]],
  strano: [['Dokumenta i novac', [['Pasoš'], ['Putno osiguranje'], ['Strana valuta']]], ['Tehnika', [['Adapter za struju']]]],
  dete: [['Ostalo', [['Igračke i knjiga'], ['Grickalice i voda'], ['Vlažne maramice']]], ['Odeća', [['Dečja presvlaka', 1]]], ['Dokumenta i novac', [['Dečja zdravstvena knjižica']]]],
  ljubimac: [['Ostalo', [['Hrana za ljubimca'], ['Povodac'], ['Činija za vodu']]], ['Dokumenta i novac', [['Pasoš za ljubimca']]]],
  kamp: [['Ostalo', [['Šator'], ['Vreća za spavanje'], ['Baterijska lampa'], ['Sprej protiv komaraca'], ['Šibice ili upaljač']]]],
};
export const GROUP_ORDER = ['Dokumenta i novac', 'Odeća', 'Higijena', 'Tehnika', 'Ostalo'];
const many = (per: number | undefined, days: number) => (per ? Math.min(8, Math.ceil(days / per) + (per === 1 ? 1 : 0)) : undefined);
export function packFor(days: number, kinds: Kind[], id: string): Thing[] {
  const out: Thing[] = []; for (const [g, rows] of [...ALWAYS, ...kinds.flatMap(k => EXTRA[k])]) for (const [t, per] of rows) { const name = tr(t); if (!out.some(q => q.t === name)) { const n = many(per, days); out.push({ id: `${id}-${out.length}`, t: name, g, ...(n && n > 1 && { n }) }); } }
  return out;
}
export const newTrip = (name: string, days: number, kinds: Kind[], at: number): Trip => ({ id: `${at}`, name: name.trim().slice(0, 60) || tr('Put'), days, kinds, items: packFor(days, kinds, `${at}`) });
const edit = (v: Trips, id: string, f: (t: Trip) => Trip): Trips => ({ list: v.list.map(t => (t.id === id ? f(t) : t)) });
export const tickItem = (v: Trips, trip: string, id: string): Trips => edit(v, trip, t => ({ ...t, items: t.items.map(({ done, ...q }) => (q.id !== id ? { ...q, ...(done && { done }) } : done ? q : { ...q, done: true as const })) }));
export const dropItem = (v: Trips, trip: string, id: string): Trips => edit(v, trip, t => ({ ...t, items: t.items.filter(q => q.id !== id) }));
/** „3 knjige” upisuje i broj. Isto dva puta se ne dodaje. */
export const addItem = (v: Trips, trip: string, text: string, at: number): Trips => { const m = text.trim().match(/^(\d{1,2})\s*(?:x|×)?\s+(.+)$/), name = (m ? m[2] : text).trim().slice(0, 60); return !name ? v : edit(v, trip, t => (t.items.some(q => plain(q.t) === plain(name)) ? t : { ...t, items: [...t.items, { id: `${at}`, t: name[0].toUpperCase() + name.slice(1), g: 'Ostalo', ...(m && +m[1] > 1 && { n: +m[1] }) }] })); };
/** Isti spisak za sledeći put, sve ponovo nespakovano. */
export const unpack = (v: Trips, trip: string): Trips => edit(v, trip, t => ({ ...t, items: t.items.map(({ done: _, ...q }) => q) }));
export const packed = (t: Trip) => t.items.filter(q => q.done).length;
