// Proslava: gosti, troškovi i šta kad treba da se uradi. Čista logika, ostaje na telefonu.
import { addDays, dayKey } from './brief.ts';
import { plain } from './assistant.ts';

export type Kind = 'rodjendan' | 'deciji' | 'slava' | 'svadba' | 'krstenje' | 'zurka';
export type Guest = { id: string; name: string; /** Koliko ih dolazi pod tim imenom. */ n: number; s: 'pozvan' | 'dolazi' | 'ne' };
export type Cost = { id: string; t: string; sum: number; paid?: boolean };
export type Job = { t: string; /** Koliko dana ranije. */ d: number; on?: boolean };
export type Party = { id: string; title: string; kind: Kind; date: string; guests: Guest[]; costs: Cost[]; budget?: number; jobs: Job[] };
export type Parties = { list: Party[] };
export const PROSLAVA = 'proslava', NO_PARTIES: Parties = { list: [] };
const LATE: [string, number][] = [['Naruči tortu', 7], ['Kupi piće', 3], ['Kupi hranu', 1], ['Napuni telefon za slike', 1]];
export const KINDS: Record<Kind, { name: string; jobs: [string, number][] }> = {
  rodjendan: { name: 'Rođendan', jobs: [['Izaberi mesto', 30], ['Pozovi goste', 21], ['Pitaj ko dolazi', 7], ...LATE] },
  deciji: { name: 'Dečiji rođendan', jobs: [['Rezerviši igraonicu', 30], ['Pošalji pozivnice', 14], ['Pitaj za alergije', 7], ['Naruči tortu', 7], ['Kupi balone i svećice', 3], ['Spremi pakete za decu', 2], ['Kupi grickalice i sokove', 1]] },
  slava: { name: 'Slava', jobs: [['Pozovi goste', 14], ['Naruči kolač i žito', 7], ['Dogovori se sa sveštenikom', 7], ['Kupi sveću i vino', 5], ['Napravi kolače', 2], ['Kupi hranu', 2], ['Spremi sto', 1]] },
  svadba: { name: 'Svadba', jobs: [['Rezerviši salu', 365], ['Nađi muziku', 300], ['Nađi fotografa', 270], ['Izaberi odeću', 180], ['Zakaži venčanje', 90], ['Pošalji pozivnice', 60], ['Naruči tortu', 45], ['Pitaj ko dolazi', 21], ['Napravi raspored sedenja', 10], ['Potvrdi sve dogovore', 7]] },
  krstenje: { name: 'Krštenje', jobs: [['Zakaži u crkvi', 45], ['Dogovori se sa kumom', 45], ['Izaberi mesto', 30], ['Pozovi goste', 21], ['Kupi odeću za krštenje', 14], ['Naruči tortu', 7]] },
  zurka: { name: 'Žurka', jobs: [['Pozovi društvo', 10], ['Napravi listu pesama', 4], ['Kupi piće', 2], ['Kupi grickalice', 1], ['Javi komšijama', 1], ['Spremi led', 0]] },
};
export const fresh = (kind: Kind, title: string, date: string, id: string, names: (s: string) => string): Party => ({ id, kind, title, date, guests: [], costs: [], jobs: KINDS[kind].jobs.map(([t, d]) => ({ t: names(t), d })) });
/** „Petrovići 4”, „Ana, Marko i Jovan” ili svako u svom redu. Broj uz ime je koliko ih dolazi. */
export function parseGuests(text: string): Omit<Guest, 'id' | 's'>[] {
  return text.split(/[\n,;]|\s+(?:i|and|und|és)\s+(?=\p{Lu})/u).flatMap(q => { const m = q.trim().match(/^(.*?\p{L}.*?)(?:\s+[x×]?\s*(\d{1,2}))?$/u), name = m?.[1].trim(); return name ? [{ name: (name[0].toUpperCase() + name.slice(1)).slice(0, 60), n: Math.max(1, +(m![2] ?? 1)) }] : []; }).slice(0, 60);
}
/** „torta 5000”, „muzika 300,50”. */
export function parseCost(text: string): { t: string; sum: number } | null { const m = text.trim().match(/^(.*\p{L}.*?)\s+(\d{1,3}(?:[. ]\d{3})+|\d+)(?:,(\d{1,2}))?\s*(?:din(?:ara)?|rsd|eur|€|e|km|ft|huf)?\.?$/iu), sum = m ? +`${m[2].replace(/[. ]/g, '')}.${m[3] ?? 0}` : 0; return m && sum > 0 && sum < 1e9 ? { t: (m[1][0].toUpperCase() + m[1].slice(1)).replace(/[\s:,-]+$/, '').slice(0, 60), sum } : null; }
export const addGuests = (p: Party, l: Omit<Guest, 'id' | 's'>[], at: number): Party => { const had = new Set(p.guests.map(g => plain(g.name))); return { ...p, guests: [...p.guests, ...l.filter(g => !had.has(plain(g.name)) && had.add(plain(g.name))).map((g, i) => ({ ...g, id: `${at}-${i}`, s: 'pozvan' as const }))].slice(0, 400) }; };
const NEXT = { pozvan: 'dolazi', dolazi: 'ne', ne: 'pozvan' } as const;
export const turnGuest = (p: Party, id: string): Party => ({ ...p, guests: p.guests.map(g => (g.id === id ? { ...g, s: NEXT[g.s] } : g)) });
export const sum = (p: Party) => { const n = (s: Guest['s']) => p.guests.filter(g => g.s === s).reduce((a, g) => a + g.n, 0), cost = p.costs.reduce((a, c) => a + c.sum, 0); return { yes: n('dolazi'), wait: n('pozvan'), no: n('ne'), cost, paid: p.costs.filter(c => c.paid).reduce((a, c) => a + c.sum, 0), each: n('dolazi') ? cost / n('dolazi') : 0 }; };
/** Poslovi koji nisu gotovi, sa danom. Propušten rok je danas. */
export const jobsAhead = (p: Party, now: Date): { t: string; date: string; i: number; late: boolean }[] => { const [y, m, d] = p.date.split('-').map(Number), today = dayKey(now); return p.jobs.flatMap((j, i) => { if (j.on) return []; const k = dayKey(new Date(y, m - 1, d - j.d)); return [{ t: j.t, i, date: k < today ? today : k, late: k < today }]; }).sort((a, b) => a.date.localeCompare(b.date)); };
/** Gruba mera po osobi za ceo obrok, u kilogramima i litrima. */
export const FOOD: [string, number, 'kg' | 'l'][] = [['Meso', 0.35, 'kg'], ['Salata', 0.2, 'kg'], ['Hleb', 0.15, 'kg'], ['Torta i kolači', 0.15, 'kg'], ['Voda i sokovi', 0.8, 'l']];
export const food = (people: number) => FOOD.map(([t, per, u]) => ({ t, n: Math.ceil(per * people * 2) / 2, u }));
export const nextParty = (v: Parties, now: Date): Party | undefined => v.list.filter(p => p.date >= dayKey(now)).sort((a, b) => a.date.localeCompare(b.date))[0];
export const byDay = (v: Parties, now: Date): Party[] => { const k = dayKey(now), up = (p: Party) => p.date >= k; return [...v.list].sort((a, b) => +up(b) - +up(a) || (up(a) ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date))); };
export const inMonth = (now: Date) => dayKey(addDays(now, 30));
