// Komande i kratki zapisi na drugim jezicima. Dani, datumi, vremena i reči za komande se pretvore u srpske,
// pa ih razume isto pravilo kao i srpski tekst. Ostatak rečenice (naziv obaveze) se ne dira.
import { type Lang, lang } from './i18n.ts';

type Rule = [string, (...g: string[]) => string];
type Speech = { days: string[]; months: string[]; and: string; rules: (day: string, month: string) => Rule[]; note: RegExp; list: string; drop?: string; commands: [RegExp, string][] };
const ON = ['nedelju', 'ponedeljak', 'utorak', 'sredu', 'četvrtak', 'petak', 'subotu'], EVERY = ['nedelje', 'ponedeljka', 'utorka', 'srede', 'četvrtka', 'petka', 'subote'];
const MONTH = ['januar', 'februar', 'mart', 'april', 'maj', 'jun', 'jul', 'avgust', 'septembar', 'oktobar', 'novembar', 'decembar'];
const at = (h: string | number, m = '00') => (+h < 24 ? `u ${+h}:${m}` : `${h}:${m}`);
const half = (h: string) => at((+h + 23) % 24, '30');
const pm = (h: string, m: string | undefined, late: boolean) => at((+h % 12) + (late ? 12 : 0), m ?? '00');

const SPEECH: Partial<Record<Lang, Speech>> = {
  en: {
    days: ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'], and: 'and',
    months: ['jan(?:uary)?', 'feb(?:ruary)?', 'mar(?:ch)?', 'apr(?:il)?', 'may', 'june?', 'july?', 'aug(?:ust)?', 'sep(?:t(?:ember)?)?', 'oct(?:ober)?', 'nov(?:ember)?', 'dec(?:ember)?'],
    rules: (d, m) => [
      ['(?:the )?day after tomorrow', () => 'prekosutra'], ['tomorrow', () => 'sutra'],
      ['(?:at )?(\\d{1,2})(?:[:.](\\d\\d))? tonight', (h, mm) => `danas ${pm(h, mm, +h < 12)}`], ['tonight at (\\d{1,2})(?:[:.](\\d\\d))?(?: ?p\\.?m\\.?)?', (h, mm) => `danas ${pm(h, mm, +h < 12)}`], ['today|tonight', () => 'danas'],
      ['(?:at )?(\\d{1,2})(?:[:.](\\d\\d))? ?(a|p)\\.?m\\.?', (h, mm, p) => pm(h, mm, p.toLowerCase() === 'p')], ['at (\\d{1,2})(?:[:.](\\d\\d))? in the (morning|afternoon|evening)', (h, mm, p) => pm(h, mm, p.toLowerCase() !== 'morning')],
      ['(?:at )?half past (\\d{1,2})', h => at(h, '30')], ['at noon', () => at(12)], ['at (\\d{1,2})[:.](\\d\\d)', at], ["at (\\d{1,2})(?: ?o'?clock)?", h => at(h)],
      ['in half an hour', () => 'za pola sata'], ['in (?:an|one) hour', () => 'za 1 sat'], ['in (\\d+) ?min(?:ute)?s?', n => `za ${n} minuta`], ['in (\\d+) ?h(?:ours?)?', n => `za ${n} sati`],
      ['every (?:other|second|2nd) day', () => 'svaki drugi dan'], ['every (\\d{1,2}) days', n => `svakih ${n} dana`], ['every (?:other|second|2nd|two) weeks?|biweekly', () => 'svake 2 nedelje'], ['every (\\d{1,2}) weeks', n => `svake ${n} nedelje`], [`every (?:other|second|2nd) (${d})`, s => other(s, 'en')],
      [`(?:on )?(?:every |the )+(first|1st|second|2nd|third|3rd|fourth|4th|last) (${d}) of (?:the|every|each) month`, (o, s) => nthOf(o, s, 'en')], [`every (first|1st|last) (${d})`, (o, s) => nthOf(o, s, 'en')],
      ['(?:on )?the last day of (?:the|every|each) month', () => 'poslednjeg dana u mesecu'], ['(?:on )?(?:the )?(\\d{1,2})(?:st|nd|rd|th) (?:of )?(?:every|each) month', n => `svakog ${n}. u mesecu`], ['every month on the (\\d{1,2})(?:st|nd|rd|th)', n => `svakog ${n}. u mesecu`], ['every month|monthly', () => 'svakog meseca'],
      ['every ?day|daily', () => 'svaki dan'], ['(?:on |every )?weekdays?', () => 'radnim danima'], ['(?:at |on |every )(?:the )?weekends?', () => 'vikendom'],
      [`every (${d}(?:(?:,| and|, and) ${d})*)`, s => every(s, 'en')], [`(?:(?:on|this|next) )?(${d})`, s => on(s, 'en')],
      [`(?:on )?(${m}) (\\d{1,2})(?:st|nd|rd|th)?(?:,? (\\d{4}))?`, (x, n, y) => date(n, x, y, 'en')], [`(?:on )?(\\d{1,2})(?:st|nd|rd|th)?(?: of)? (${m})(?: (\\d{4}))?`, (n, x, y) => date(n, x, y, 'en')],
      ['count ?down(?: to| until)?', () => 'odbrojavaj do']],
    note: /^(?:please )?(?:add|note(?: down)?|write down|remind me(?: to| about)?)\s+(.*)$/i, list: '(?:to|on) (?:the |my )?(?:shopping )?list', drop: '(?:to|on) (?:the |my )?to-?do(?:s| list)',
    commands: [[/alarm|wake me/, 'alarm'], [/shopping|to buy|need to buy/, 'spisak'], [/(?:how many|number of|my) steps/, 'broj koraka'], [/(?:did|have) i (?:\w+ )?(?:sleep|slept)|\bi slept\b/, 'spavao'], [/birthday|important date|anniversar/, 'rodjendani'], [/weather|forecast|rain|snow|temperature|outside/, 'vreme'], [/do i have|schedule|calendar|plans|to-?do|meeting|my day/, 'obaveze'],
      [/news/, 'vesti'], [/calculator/, 'kalkulator'], [/stock|crypto/, 'berza'], [/what time|the time/, 'koliko je sati']],
  },
  de: {
    days: ['sonntag', 'montag', 'dienstag', 'mittwoch', 'donnerstag', 'freitag', 'samstag'], and: 'und',
    months: ['jan(?:uar)?', 'feb(?:ruar)?', 'märz', 'apr(?:il)?', 'mai', 'juni?', 'juli?', 'aug(?:ust)?', 'sep(?:t(?:ember)?)?', 'okt(?:ober)?', 'nov(?:ember)?', 'dez(?:ember)?'],
    rules: (d, m) => [
      ['übermorgen', () => 'prekosutra'], ['morgen(?: früh)?', () => 'sutra'], ['heute abend (?:um )?(\\d{1,2})(?:[:.](\\d\\d))?(?: ?uhr)?', (h, mm) => `danas ${pm(h, mm, +h < 12)}`], ['heute(?: abend)?', () => 'danas'],
      ['(?:um )?halb (\\d{1,2})', half], ['(?:um )?(\\d{1,2}) ?uhr (\\d\\d)', at], ['um (\\d{1,2})[:.](\\d\\d)(?: ?uhr)?', at], ['(\\d{1,2})[:.](\\d\\d) ?uhr', at], ['um (\\d{1,2})(?: ?uhr)?', h => at(h)], ['(\\d{1,2}) ?uhr', h => at(h)],
      ['in einer halben stunde', () => 'za pola sata'], ['in einer stunde', () => 'za 1 sat'], ['in (\\d+) ?min(?:uten?)?', n => `za ${n} minuta`], ['in (\\d+) ?stunden?', n => `za ${n} sati`],
      ['jeden zweiten tag', () => 'svaki drugi dan'], ['alle (\\d{1,2}) tage', n => `svakih ${n} dana`], ['(?:alle zwei|jede zweite) wochen?', () => 'svake 2 nedelje'], ['alle (\\d{1,2}) wochen', n => `svake ${n} nedelje`], [`jeden zweiten (${d})`, s => other(s, 'de')],
      [`(?:am|jeden) (ersten|1\\.|zweiten|2\\.|dritten|3\\.|vierten|4\\.|letzten) (${d}) (?:des|jedes|im|jeden) monats?`, (o, s) => nthOf(o, s, 'de')], [`jeden (ersten|letzten) (${d})`, (o, s) => nthOf(o, s, 'de')],
      ['am letzten tag (?:des|jedes|im) monats?', () => 'poslednjeg dana u mesecu'], ['(?:am|jeden) (\\d{1,2})\\. (?:jedes|jeden|des|im) monats?', n => `svakog ${n}. u mesecu`], ['jeden monat|monatlich', () => 'svakog meseca'],
      ['jeden tag|täglich', () => 'svaki dan'], ['werktags|an werktagen|jeden werktag', () => 'radnim danima'], ['am wochenende|jedes wochenende', () => 'vikendom'],
      [`jeden (${d}(?:(?:,| und) ${d})*)`, s => every(s, 'de')], [`(${d})s`, s => every(s, 'de')], [`(?:(?:am|diesen|nächsten) )?(${d})`, s => on(s, 'de')],
      [`(?:am )?(\\d{1,2})\\.? ?(${m})(?: (\\d{4}))?`, (n, x, y) => date(n, x, y, 'de')], ['countdown(?: bis(?: zum)?| zum)?', () => 'odbrojavaj do']],
    note: /^(?:bitte )?(?:notiere?|schreibe?(?: auf)?|erinnere? mich(?: an| daran)?|füge?|setze?|neue aufgabe:?)\s+(.*?)(?:\s+hinzu)?$/i, list: '(?:auf|zu) (?:die |der |meine |meiner )?(?:einkaufs)?liste|zur (?:einkaufs)?liste',
    commands: [[/weck|alarm/, 'alarm'], [/einkauf|muss ich kaufen/, 'spisak'], [/wie viele schritte|meine schritte/, 'broj koraka'], [/geschlafen/, 'spavao'], [/geburtstag|jahrestag/, 'rodjendani'], [/wetter|regen|regnet|schnei|temperatur|vorhersage/, 'vreme'], [/habe ich|termin|kalender|aufgabe|steht an|mein tag/, 'obaveze'],
      [/nachricht|news/, 'vesti'], [/rechner/, 'kalkulator'], [/börse|aktien/, 'berza'], [/wie spät|wie viel uhr|uhrzeit/, 'koliko je sati']],
  },
  hu: {
    days: ['vasárnap', 'hétfő', 'kedd', 'szerd[aá]', 'csütörtök', 'péntek', 'szombat'], and: 'és',
    months: ['január', 'február', 'március', 'április', 'május', 'június', 'július', 'augusztus', 'szeptember', 'október', 'november', 'december'],
    rules: (d, m) => [
      ['holnapután', () => 'prekosutra'], ['holnap(?: reggel| este)?', () => 'sutra'], ['ma(?: este)?', () => 'danas'],
      ['fél óra múlva', () => 'za pola sata'], ['egy óra múlva', () => 'za 1 sat'], ['(\\d+) ?perc múlva', n => `za ${n} minuta`], ['(\\d+) ?óra múlva', n => `za ${n} sati`],
      ['fél (\\d{1,2})(?:-?(?:kor|re|ra))?', half], ['(\\d{1,2}) ?óra (\\d\\d)(?: ?perc(?:kor|re)?)?', at], ['(\\d{1,2})[:.](\\d\\d)(?:-?(?:kor|re|ra))?', at], ['(\\d{1,2}) ?(?:órakor|órára|óra)', h => at(h)], ['(\\d{1,2})-?(?:kor|re|ra)', h => at(h)],
      ['minden második nap(?:on)?', () => 'svaki drugi dan'], ['(\\d{1,2}) naponta', n => `svakih ${n} dana`], ['kéthetente|minden második hét(?:en)?', () => 'svake 2 nedelje'], ['(\\d{1,2}) hetente', n => `svake ${n} nedelje`], [`minden második (${d})(?:[oeö]?n)?`, s => other(s, 'hu')],
      [`(?:minden|a) hónap (első|második|harmadik|negyedik|utolsó) (${d})(?:[jáéiae]*n)?`, (o, s) => nthOf(o, s, 'hu')],
      ['(?:minden|a) hónap utolsó napján', () => 'poslednjeg dana u mesecu'], ['minden hónap (\\d{1,2})(?:\\.|-?[áéaei]n)', n => `svakog ${n}. u mesecu`], ['minden hónapban|havonta', () => 'svakog meseca'],
      ['minden nap|naponta', () => 'svaki dan'], ['(?:minden )?(?:hétköznap(?:onként|okon)?|munkanap(?:okon)?)', () => 'radnim danima'], ['(?:minden )?hétvégén(?:ként)?', () => 'vikendom'],
      [`minden (${d}(?:[oeö]?n)?(?:(?:,| és) ${d}(?:[oeö]?n)?)*)`, s => every(s, 'hu')], [`(${d})(?:[oeö]?n)?`, s => on(s, 'hu')],
      [`(?:(\\d{4})\\.? )?(${m}) (\\d{1,2})(?:\\.|-?[aáeéi]n?)?`, (y, x, n) => date(n, x, y, 'hu')], ['visszaszámlálás', () => 'odbrojavaj do']],
    note: /^(?:írd fel|jegyezd fel|add hozzá|adj hozzá|tedd(?: fel)?|vedd fel|emlékeztess)(?:,? hogy)?\s+(.*)$/i, list: 'a (?:bevásárló)?list(?:ára|ához)',
    commands: [[/ébressz|ébreszt|kelts/, 'alarm'], [/bevásárl|kell venn/, 'spisak'], [/hány lépés|lépésszám/, 'broj koraka'], [/aludtam/, 'spavao'], [/születésnap|évforduló/, 'rodjendani'], [/időjárás|milyen idő|idő lesz|esik|eső|havaz|hőmérséklet/, 'vreme'], [/program|teendő|naptár|mi vár|dolgom/, 'obaveze'],
      [/hír/, 'vesti'], [/számológép/, 'kalkulator'], [/tőzsde|részvény/, 'berza'], [/hány óra|mennyi az idő/, 'koliko je sati']],
  },
};
const which = (list: string[], s: string) => list.findIndex(x => new RegExp(`^${x}`, 'i').test(s.trim()));
const every = (s: string, l: Lang) => `svakog ${s.split(new RegExp(`\\s*(?:,|\\s${SPEECH[l]!.and}\\s)\\s*`, 'i')).filter(Boolean).map(x => EVERY[which(SPEECH[l]!.days, x)]).join(' i ')}`;
const other = (s: string, l: Lang) => `svakog drugog ${EVERY[which(SPEECH[l]!.days, s)]}`;
const NTH: [RegExp, string][] = [[/^(first|1|erst|első)/i, 'prvog'], [/^(second|2|zweit|második)/i, 'drugog'], [/^(third|3|dritt|harmadik)/i, 'trećeg'], [/^(last|letzt|utolsó)/i, 'poslednjeg']];
const nthOf = (o: string, s: string, l: Lang) => `svakog ${NTH.find(([r]) => r.test(o))?.[1] ?? 'četvrtog'} ${EVERY[which(SPEECH[l]!.days, s)]} u mesecu`;
const on = (s: string, l: Lang) => `u ${ON[which(SPEECH[l]!.days, s)]}`;
const date = (d: string, m: string, y: string | undefined, l: Lang) => `${d}. ${MONTH[SPEECH[l]!.months.findIndex(x => new RegExp(`^(?:${x})$`, 'i').test(m))]}${y ? ` ${y}` : ''}`;
const swap = (s: string, [p, f]: Rule) => s.replace(new RegExp(`(^|[\\s,])(?:${p.replace(/ (?![?*])/g, '\\s+')})(?=[\\s,.!?]|$)`, 'gi'), (_, before: string, ...g: unknown[]) => before + f(...(g.slice(0, g.findIndex(x => typeof x === 'number')) as string[])));

/** `command` uključuje i reči za komande ("weather", "wetter"), koje u nazivu obaveze ne smeju da se diraju. */
export function toSerbian(text: string, command = false, from: Lang = lang()): string {
  const sp = SPEECH[from];
  if (!sp) return text;
  const rules = sp.rules(`(?:${sp.days.join('|')})`, `(?:${sp.months.join('|')})`), out = rules.reduce(swap, text);
  if (!command) return out;
  const note = out.replace(/[.!?]+$/, '').match(sp.note);
  if (note) return `dodaj ${[[sp.list, () => 'na spisak'], ...(sp.drop ? [[sp.drop, () => '']] : [])].reduce((s, r) => swap(s, r as Rule), note[1])}`;
  const plain = text.toLowerCase(), hit = sp.commands.find(([re]) => re.test(plain))?.[1];
  // "Ana's birthday March 12" je nov datum, a "birthdays" pitanje.
  if (!hit || (hit === 'rodjendani' && /\d/.test(text)) || /^odbroj/i.test(out)) return out;
  const day = /(?:^|\s)(prekosutra|sutra|u (?:ponedeljak|utorak|sredu|četvrtak|petak|subotu|nedelju))(?=\W|$)/.exec(out)?.[1];
  return hit === 'alarm' ? `alarm ${out}` : `${hit}${day ? ` ${day}` : ''}`;
}
