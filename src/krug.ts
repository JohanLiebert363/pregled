// Ostani u kontaktu: na koliko dana želiš da se čuješ sa kim. Čista logika, samo na telefonu.
import { plain } from './assistant.ts';
import { addDays, atTime, dayKey } from './brief.ts';

export type Friend = { id: string; name: string; /** Na koliko dana. */ every: number; log: string[]; /** Telefon za poziv i poruku, ako je upisan. */ tel?: string; /** O čemu pitati sledeći put. */ ask?: string; /** Dan kad je dodat, dok nema nijednog razgovora. */ d: string };
export type Circle = { list: Friend[] };
export const KRUG = 'krug', NO_CIRCLE: Circle = { list: [] }, MOST_FRIENDS = 50, PACE = [3, 7, 14, 30, 60, 90] as const;
const gap = (a: string, b: string) => Math.round((atTime(b, '12:00') - atTime(a, '12:00')) / 864e5);
export function addFriend(v: Circle, name: string, id: string, now: Date): Circle | null { const t = name.trim().slice(0, 40); return !t || v.list.length >= MOST_FRIENDS || v.list.some(f => plain(f.name) === plain(t)) ? null : { list: [...v.list, { id, name: t[0].toUpperCase() + t.slice(1), every: 14, log: [], d: dayKey(now) }] }; }
/** Dan kad je vreme. Novi čeka pola razmaka, da ne budu svi na redu prvog dana. */
export const callDay = (f: Friend) => { const last = f.log.at(-1); return dayKey(addDays(new Date(atTime(last ?? f.d, '12:00')), last ? f.every : Math.ceil(f.every / 2))); };
export const sinceTalk = (f: Friend, now: Date) => (f.log.length ? gap(f.log.at(-1)!, dayKey(now)) : null);
export const byTurn = (v: Circle, now: Date) => v.list.map(f => ({ f, left: gap(dayKey(now), callDay(f)) })).sort((a, b) => a.left - b.left || a.f.name.localeCompare(b.f.name));
export const toCall = (v: Circle, now: Date) => byTurn(v, now).filter(q => q.left <= 0).map(q => q.f);
export const talked = (v: Circle, ids: string[], day: string): Circle => ({ list: v.list.map(f => (ids.includes(f.id) ? { ...f, log: f.log.includes(day) ? f.log : [...f.log, day].sort().slice(-60) } : f)) });
export const patchFriend = (v: Circle, id: string, p: Partial<Friend>): Circle => ({ list: v.list.map(f => (f.id === id ? { ...f, ...p } : f)) });
export const telOf = (t: string) => { const n = t.replace(/[^\d+]/g, ''); return /^\+?\d{5,15}$/.test(n) ? n : undefined; };
/** Ime u rečenici, i kad je u padežu: „sa Anom”, „Marka”. */
export function named(text: string, l: { id: string; name: string }[]): string[] {
  const words = plain(text).split(/[^a-z0-9]+/).filter(w => w.length > 1);
  return l.filter(f => { const first = plain(f.name).split(/[^a-z0-9]+/)[0], stem = first.replace(/[aeiou]$/, ''); return stem.length > 1 && words.some(w => w === first || (/^(?:|a|e|i|o|u|om|em|om|nog|nom|jem|ju|val|vel|nak|nek)$/.test(w.startsWith(stem) ? w.slice(stem.length) : 'x'))); }).map(f => f.id);
}
/** „Čula sam se sa Anom”, „pričao sam sa Markom”, „talked to Ana”. */
export function saidTalk(text: string, l: { id: string; name: string }[]): string[] | null {
  const q = plain(text).trim().replace(/[.!]+$/, ''); if (!l.length || /\?/.test(text) || q.split(/\s+/).length > 8) return null;
  const m = q.match(/^(?:danas )?(?:(?:cu(?:o|la)|vide(?:o|la)|nas(?:ao|la)) sam se|cu(?:li|le) smo se|(?:prica|razgovara)(?:o|la) sam|(?:po)?zva(?:o|la) sam|(?:i )?(?:just )?(?:called|talked (?:to|with)|spoke (?:to|with))|ich habe (?=.*(?:angerufen|gesprochen|telefoniert))|beszeltem|felhivtam)\s+(.+)$/); if (!m || /\d|\bsutra\b|\btomorrow\b/.test(m[1])) return null;
  const hit = named(m[1].replace(/^(?:danas )?sa? /, ''), l); return hit.length ? hit : null;
}
