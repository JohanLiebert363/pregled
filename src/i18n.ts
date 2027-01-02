// Jezik aplikacije. Tekst u kodu je srpski i ujedno ključ za prevod: tr('Danas') ili tr`Najviše ${x}°`.
import { COUNTS, WORDS } from './words.ts';

export const LANGS = [['sr', 'Srpski'], ['sr-Cyrl', 'Српски'], ['en', 'English'], ['de', 'Deutsch'], ['hu', 'Magyar']] as const;
export type Lang = (typeof LANGS)[number][0];
const AT: Partial<Record<Lang, number>> = { en: 0, de: 1, hu: 2 };
let table: Map<string, string[]> | null = null, now: Lang = 'sr';
export const words = () => (table ??= new Map(WORDS.split('\n').filter(l => l.includes('|')).map(l => { const [k, ...v] = l.split('|'); return [k, v]; })));

export const lang = () => now;
export const setLang = (l: Lang) => { now = LANGS.some(([k]) => k === l) ? l : 'sr'; };

const CYR: Record<string, string> = { a: 'а', b: 'б', c: 'ц', č: 'ч', ć: 'ћ', d: 'д', dž: 'џ', đ: 'ђ', e: 'е', f: 'ф', g: 'г', h: 'х', i: 'и', j: 'ј', k: 'к', l: 'л', lj: 'љ', m: 'м', n: 'н', nj: 'њ', o: 'о', p: 'п', r: 'р', s: 'с', š: 'ш', t: 'т', u: 'у', v: 'в', z: 'з', ž: 'ж' };
// Imena i skraćenice ostaju latinicom.
const KEEP = /Health Connect|Samsung Health|\bREM\b|\bPlay\b|\bAndroid|Etcode|Pregled AI|Business|Free|\bPro\b|Apple|Google|Viber|WhatsApp|Microsoft|Outlook|Hotmail|IMAP|imap\.\S+|Google Authenticator|About you|Google Drive|GitHub(?: token)?|YouTube|Gmail|Ollam\w*|Now Bar|Samsung|One UI|Developer options|Live notifications for all apps|Expo Go|GPS|UV|AI|Widgets|\bmin\b|\d+h|\{\d\}h|\{\d\}|\{[a-z]+\}/g;
const letters = (s: string) => s.replace(/dž|lj|nj|[a-zčćžšđ]/gi, c => { const l = CYR[c.toLowerCase()]; return !l ? c : c[0] === c[0].toLowerCase() ? l : l.toUpperCase(); });
export function cyrillic(s: string): string {
  let out = '', from = 0;
  s = s.replace(/widget(?!s)/g, 'vidžet');
  for (const m of s.matchAll(KEEP)) { out += letters(s.slice(from, m.index)) + m[0]; from = m.index + m[0].length; }
  return out + letters(s.slice(from));
}

/** Posle ovih reči nemački traži treći padež: „in 3 Tagen”, a „noch 3 Tage”. */
const DATIVE = /(?:^|[\s(])(?:in|seit|vor|von|nach|mit|zu|aus|bei|letzten|ersten)(?: etwa)? $/i;
const dative = (arg: string, before: string) => (DATIVE.test(before) && /^(?!1 )\d+ \p{Lu}[\p{L}]*(?:e|er|el)$/u.test(arg) ? `${arg}n` : arg);

/** Prevod na izabrani jezik. Podaci u {0}, {1}… se ne prevode. */
export function tr(text: string | readonly string[], ...args: unknown[]): string {
  const key = typeof text === 'string' ? text : text.reduce((o, p, i) => `${o}{${i - 1}}${p}`), at = AT[now];
  const said = (at === undefined ? undefined : words().get(key)?.[at]) ?? key.replace(/#\S+$/, '');
  return (now === 'sr-Cyrl' ? cyrillic(said) : said).replace(/\{(\d)\}/g, (m, i, at, all) => (+i < args.length ? (now === 'de' ? dative(String(args[+i]), String(all).slice(0, at)) : String(args[+i])) : m));
}
/** Mala slova usred rečenice. Nemačke imenice ostaju velike. */
export const low = (s: string) => (now === 'de' ? s : s.toLowerCase());
export const plural = (n: number, one: string, few: string, many: string) => {
  const at = AT[now], a = n % 10, b = n % 100;
  if (at !== undefined) { const f = COUNTS[one]?.[at]; if (f) return `${n} ${f[n === 1 ? 0 : 1]}`.trim(); }
  const w = a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many;
  return `${n} ${now === 'sr-Cyrl' ? cyrillic(w) : w}`;
};
/** Za uputstva AI-ju. */
export const inLanguage = () => ({ sr: 'na srpskom, ekavicom i latinicom', 'sr-Cyrl': 'na srpskom, ekavicom i ćirilicom', en: 'na engleskom', de: 'na nemačkom', hu: 'na mađarskom' })[now];
export const speechCode = () => ({ sr: 'sr-RS', 'sr-Cyrl': 'sr-RS', en: 'en-US', de: 'de-DE', hu: 'hu-HU' })[now];
