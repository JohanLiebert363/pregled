// Beleške koje korisnik piše za sebe: šifra kapije, ideja, mere za zavese. Ostaju na telefonu i AI ih ne vidi.
// (`beleske.ts` je nešto drugo: ono što AI zna o korisniku.)
import { plain } from './assistant.ts';

export type Zapis = { id: string; text: string; /** Poslednja izmena. */ at: number; /** Stoji na vrhu. */ pin?: boolean };
export const ZAPISI = 'zapisi', LONGEST = 4000, MOST_NOTES = 500;

/** Red spiska: „[ ] mleko” ili „[x] mleko”, kako ga piše i većina drugih aplikacija. */
const MARK = /^\s*(?:[-*]\s*)?\[([ xX✓]?)\]\s*/;
export type Item = { /** Broj reda u tekstu. */ i: number; t: string; on: boolean };
export const items = (text: string): Item[] => text.split('\n').flatMap((l, i) => { const m = l.match(MARK), t = m ? l.slice(m[0].length).trim() : ''; return m && t ? [{ i, t, on: /[xX✓]/.test(m[1]) }] : []; });
export const tickItem = (text: string, i: number): string => text.split('\n').map((l, k) => (k === i ? l.replace(MARK, (_, x) => (/[xX✓]/.test(x) ? '[ ] ' : '[x] ')) : l)).join('\n');
/** Spisak postoji i kad mu je jedini red još prazan. */
export const isList = (text: string) => text.split('\n').some(l => MARK.test(l));
export const addItem = (text: string, t: string): string => `${text.replace(/(?:\s|\n[ \t]*\[ ?\][ \t]*(?=\n|$))+$/, '')}\n[ ] ${t.replace(/\s+/g, ' ').trim()}`;
/** Svaki red ispod naslova postaje stavka. Crtice i brojevi na početku se sklanjaju, a postojeće stavke ostaju kakve jesu. */
export function toItems(text: string): string { const l = text.split('\n'), top = l.findIndex(q => q.trim()); return l.map((q, i) => (i <= top || !q.trim() || MARK.test(q) ? q : `[ ] ${q.trim().replace(/^(?:[-*•]|\d{1,2}[.)])\s+/, '')}`)).join('\n'); }
/** Urađeno se sklanja, a ostatak teksta ostaje. */
export const clearDone = (text: string): string => { const gone = new Set(items(text).filter(q => q.on).map(q => q.i)); return text.split('\n').filter((_, i) => !gone.has(i)).join('\n'); };
/** Počeci za praznu belešku: naslov, redovi koji se popunjavaju i da li sledi spisak. */
export const STARTS: { name: string; rows: string[]; list?: boolean }[] = [{ name: 'Spisak', rows: [], list: true }, { name: 'Sastanak', rows: ['Ko je bio', 'Dogovoreno'], list: true }, { name: 'Ideja', rows: ['Šta', 'Zašto', 'Prvi korak'] }, { name: 'Za i protiv', rows: ['Za', 'Protiv', 'Odluka'] }];
/** Prvi red je naslov, a ostalo je izvod. Prazni redovi se preskaču. */
export function parts(text: string): { title: string; rest: string } {
  const [title = '', ...rest] = text.split('\n').map(l => l.replace(MARK, '').trim()).filter(Boolean);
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
