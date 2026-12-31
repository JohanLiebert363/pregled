// Beleške koje korisnik piše za sebe: šifra kapije, ideja, mere za zavese. Ostaju na telefonu i AI ih ne vidi.
// (`beleske.ts` je nešto drugo: ono što AI zna o korisniku.)
import { plain } from './assistant.ts';

export type Zapis = { id: string; text: string; /** Poslednja izmena. */ at: number; /** Stoji na vrhu. */ pin?: boolean };
export const ZAPISI = 'zapisi', LONGEST = 4000, MOST_NOTES = 500;

/** Prvi red je naslov, a ostalo je izvod. Prazni redovi se preskaču. */
export function parts(text: string): { title: string; rest: string } {
  const [title = '', ...rest] = text.split('\n').map(l => l.trim()).filter(Boolean);
  return { title, rest: rest.join(' ') };
}
/** Upis ili izmena. Beleška bez teksta se ne čuva. */
export function put(list: Zapis[], z: Zapis): Zapis[] {
  const text = z.text.slice(0, LONGEST), next = { ...z, text };
  if (!text.trim()) return list.some(q => q.id === z.id) ? list.filter(q => q.id !== z.id) : list;
  if (list.some(q => q.id === z.id)) return list.map(q => (q.id === z.id ? next : q));
  return list.length >= MOST_NOTES ? list : [...list, next];
}
export const pin = (list: Zapis[], id: string): Zapis[] => list.map(({ pin: on, ...q }) => (q.id === id ? { ...q, ...(!on && { pin: true }) } : { ...q, ...(on && { pin: true }) }));
/** Zakačene pa najnovije. */
export const sorted = (list: Zapis[]): Zapis[] => [...list].sort((a, b) => +!!b.pin - +!!a.pin || b.at - a.at);

const VERB = '(?:dodaj|zapiši|zapisi|upiši|upisi|napravi|napiši|napisi|nova|novu|add|take|make|write|new|neue|schreib|mach|új|írj)', NOUN = '(?:bele[sš]k[aeu]|note|notiz|jegyzetet|jegyzet)';
const FULL = new RegExp(`^\\s*${VERB}\\s+(?:(?:a|an|eine|egy|mi)\\s+)?${NOUN}(?=[\\s:,.!-]|$)\\s*[:,.!-]?\\s*([\\s\\S]*)$`, 'iu'), SHORT = new RegExp(`^\\s*${NOUN}\\s*:\\s*([\\s\\S]*)$`, 'iu');
/** „zapiši belešku kod za kapiju 4512” ili „beleška: ...”. Prazno ako nije rečeno šta, a null ako rečenica nije o belešci. */
export const noteCommand = (text: string): string | null => { const m = text.match(FULL) ?? text.match(SHORT); return m && m[1].trim().slice(0, LONGEST); };
/** Sve reči moraju da postoje, bilo kojim redom, bez obzira na kvačice i pismo. */
export const matches = (text: string, query: string): boolean => { const t = plain(text), w = plain(query).split(/\s+/).filter(Boolean); return w.length > 0 && w.every(x => t.includes(x)); };
