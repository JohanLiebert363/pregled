// Troškovi: „kafa 250" postane trošak, a plaćanje iz poruke banke ili novčanika se upiše samo. Sve se računa na telefonu, bez AI-ja i bez interneta.
import { latin, plain } from './assistant.ts';
import { addDays, dayKey, pad } from './brief.ts';
import { findDate } from './dates.ts';
import type { Message } from './dogovor';
import { toSerbian } from './govor.ts';
import { lang, tr } from './i18n.ts';
import { type Bill, CURRENCIES, type Currency, money, moneyIn, takeMoney } from './racuni.ts';
import { cleanText } from './unos.ts';

export const CATS = [['hrana', 'Namirnice'], ['kafa', 'Kafa i hrana napolju'], ['prevoz', 'Prevoz'], ['dom', 'Dom i računi'], ['zdravlje', 'Zdravlje i nega'], ['odeca', 'Odeća'], ['zabava', 'Zabava'], ['ostalo', 'Ostalo']] as const;
export type Cat = (typeof CATS)[number][0];
/** `at` je trenutak plaćanja, da se isto plaćanje iz dve poruke ne upiše dva puta. `auto` je iz poruke, a `bill` iz računa. */
export type Spend = { id: string; title: string; amount: number; cur: Currency; date: string; cat: Cat; at?: number; auto?: boolean; bill?: boolean };
export type Limit = { amount: number; cur: Currency };
/** Mesečni limit po grupi, u valuti ukupnog limita. */
export type Groups = Partial<Record<Cat, number>>;
export const SPENDS = 'troskovi', MOST = 3000;

const GUESS: [Cat, RegExp][] = [
  ['kafa', /kaf[aeiu]|coffee|kaffee|\bkave|restoran|restaurant|ruca?k|ruce?k|dorucak|vecer[aeu]|\bpic[ae]\b|pizz|burger|\bmek\b|mcdonald|\bkfc|wolt|glovo|donesi|foodpanda|lieferando|bistro|\bbar\b|pab\b|\bpub\b|pekar|bakery|backerei|pekseg|poslastic|sladoled|etterem|dinner|lunch|breakfast|costa|starbucks|coffee ?shop/],
  ['hrana', /maxi|idea\b|roda\b|lidl|univerexport|\bdis\b|aroma|mercator|konzum|tempo|aldi|rewe|edeka|penny|spar\b|kaufland|tesco|auchan|market|namirnic|prodavnic|hleb|mleko|meso|pijac|voce|povrce|grocer|supermarkt|lebensmittel|elelmiszer|bolt\b(?=.*food)/],
  ['prevoz', /goriv|benzin|dizel|gorivo|\bnis\b|\bomv\b|\bmol\b|gazprom|lukoil|petrol|shell|\bgas\b|fuel|taxi|taksi|\bbus\b|busplus|autobus|\bvoz\b|srbijavoz|train|bahn|vonat|parking|putarin|\btoll\b|uber|cargo|yandex|\bbolt\b|avion|karta za|tanken|parkol/],
  ['dom', /kirij|stanarin|\brent\b|miete|lakber|struj|\beps\b|\bvod[aeu]\b|grejanj|infostan|internet|telefon|\bsbb\b|\bmts\b|yettel|\ba1\b|telekom|namestaj|ikea|jysk|emmezeta|electricity|strom|villany|popravk|majstor/],
  ['zdravlje', /apotek|pharmac|apotheke|gyogyszer|\blek(?:ov[ie])?\b|doktor|zubar|lekar|dentist|doctor|\bdm\b|lilly|benu|kozmet|frizer|sisanj|haircut|friseur|fodrasz|teretan|\bgym\b|vitamin/],
  ['odeca', /odec|obuc|patik|cipel|majic|jakn|pantalon|\bzara\b|h&m|\bhm\b|reserved|new yorker|decathlon|sport ?vision|\bnike|adidas|deichmann|clothes|shoes|kleidung|schuhe|ruha|cipo/],
  ['zabava', /bioskop|cinema|kino|mozi|film|koncert|concert|netflix|spotify|youtube|steam|playstation|\bxbox|igric|\bgame|\bigr[aeu]\b|knjig|\bbook|izlaz|zurk|party|poklon|gift|geschenk|ajandek|hbo|disney/],
];
export const catOf = (title: string): Cat => { const t = plain(title); return GUESS.find(([, re]) => re.test(t))?.[0] ?? 'ostalo'; };
/** Grupa koja je ranije izabrana za isti naziv, a inače ona koja se pogađa iz reči. */
export function learned(list: Spend[], title: string): Cat { const t = plain(title).trim(); for (let i = list.length - 1; i >= 0 && i > list.length - 800; i--) if (plain(list[i].title).trim() === t) return list[i].cat; return catOf(title); }
export const homeCur = (): Currency => { const l = lang(); return l === 'de' ? 'EUR' : l === 'hu' ? 'HUF' : 'RSD'; };

const B = '(?<=^|[\\s,.])', E = '(?=[\\s,.!]|$)', word = (s: string) => new RegExp(`${B}(?:${s})${E}`, 'iu');
const AGO: [RegExp, number][] = [[word('prekjuče|prekjuce|vorgestern|tegnapelőtt|day before yesterday'), 2], [word('juče|juce|sinoć|sinoc|yesterday|gestern|tegnap'), 1], [word('danas|today|heute'), 0]];
const LEAD = /^(?:(?:ja\s+)?(?:potroši(?:o|la)|potrosi(?:o|la)|plati(?:o|la)|da(?:o|la))\s*(?:sam)?|(?:potrošak|trošak|trosak|upiši trošak|dodaj trošak)|(?:i\s+)?(?:spent|paid)|ich habe|elköltöttem|fizettem)(?=\s|$)/iu, TAIL = /\s(?:ausgegeben|bezahlt)$/i, PREP = /^(?:na|za|u|on|for|at|für|im|in|bei)\s+/i;

/** "kafa 250", "potrošio sam 5000 din na gorivo juče", "20 € večera 24. decembra". Bez iznosa ili naziva nema troška. */
export function parseSpend(input: string, now: Date, cur: Currency = homeCur()): Omit<Spend, 'id'> | null {
  let s = ` ${latin(input).trim()} `, date = dayKey(now);
  for (const [re, n] of AGO) if (re.test(s)) { s = s.replace(re, ' '); date = dayKey(addDays(now, -n)); break; }
  const f = findDate(` ${toSerbian(s.trim())} `);
  if (f) { const y = f.year ?? now.getFullYear(), k = `${y}-${pad(f.m)}-${pad(f.d)}`; date = k <= dayKey(now) ? k : f.year ? dayKey(now) : `${y - 1}${k.slice(4)}`; s = f.rest; }
  const m = takeMoney(s, cur); if (!m) return null;
  let title = m.rest.replace(/\s+/g, ' ').trim().replace(LEAD, '').replace(TAIL, '').replace(/^[\s,.:;-]+|[\s,.:;-]+$/g, '').replace(PREP, '');
  title = title.replace(/^[\s,.:;-]+|[\s,.:;-]+$/g, '').slice(0, 60);
  return title ? { title: title[0].toUpperCase() + title.slice(1), amount: m.amount, cur: m.cur, date, cat: catOf(title) } : null;
}

const PAID = /placen|placanj|platili|kupovin|transakcij|naplacen|terecen|zaduzen|kartic|purchase|paid|payment|spent|charged|transaction|\bcard\b|zahlung|bezahlt|karte|abbuchung|vasarlas|fizet|kartya|terheles/;
/** Odbijena plaćanja, kodovi za potvrdu, uplate, povraćaji i reklame nisu trošak. */
const NOT = /odbij|neuspe|nije (?:uspe|izvrs|prosl)|declin|fail|abgelehnt|elutasit|kod je|kod:|kod za |sifr|lozink|\botp\b|verifik|verific|jednokratn|one.?time|passcode|security code|\btan\b|bestatigung|prijav[ei]|uplat|uplacen|priliv|primljen|primili|isplacen|received|refund|povrac|storn|revers|credited|gutschrift|eingang|erhalten|jovair|beerkez|visszater|dospe|\bdue\b|fallig|esedekes|popust|(?<!trans)akcij|% ?off|\bsale\b|osvoji|\bwin\b|rabatt|gewinn|kedvezm|pozajm|\bloan\b|kredit(?!n|k)/;
/** Prijatelj koji piše o svom novcu, a ne banka. */
const FRIEND = /(?:^|[^a-z])(?:sam|smo|cu|cemo|mi|i'll|i'm|i|we|ich|wir|vrati|duguje\w*|owe)(?=[^a-z]|$)/;
const REST = /stanj|raspoloz|saldo|balance|available|limit|verfugbar|kontostand|egyenleg|dostupno/;
const SHOP = /(?:(?<=^|[\s,.;(])(?:kod|trgovac|prodavac|prodajno mesto|na prodajnom mestu|mesto|merchant|at|bei|hely|kereskedő)(?=[\s:])|@)\s*:?\s*([^\n,;]{2,60})/iu;
const nice = (s: string): string => {
  const t = s.replace(/\s(?:dana|datum|iznos|na dan|on|am|vreme|stanje|raspoloz|kartic\p{L}*|card|ref|with|mit)(?=[\s:.]).*$/iu, '').replace(/\s+[#*]?\d.*$/, '').replace(/[.\s*:-]+$/, '').replace(/\s+/g, ' ').trim().slice(0, 40);
  return t === t.toUpperCase() ? t.toLowerCase().replace(/(?<=^|[\s.-])\p{L}/gu, c => c.toUpperCase()) : t;
};
/** Plaćanje iz poruke banke ili iz novčanika na telefonu. Poruku je pisao neko drugi, pa iz nje nastaje samo iznos i naziv prodavnice. */
export function readPayment(m: Message): Omit<Spend, 'id'> | null {
  const text = latin(cleanText(m.text, true)).trim(), from = latin(cleanText(m.from)).replace(/\s+/g, ' ').trim(), low = plain(`${from} ${text}`), wallet = /wallet|samsung pay|google pay|novcanik/.test(plain(m.app));
  if (NOT.test(low) || (!wallet && (!PAID.test(low) || FRIEND.test(plain(text))))) return null;
  // Poruka banke nosi i stanje na računu, pa se uzima prvi iznos ispred kog ne piše da je to stanje.
  const hit = moneyIn(text).find(a => !REST.test(plain(text.slice(Math.max(0, a.at - 28), a.at)))); if (!hit) return null;
  const after = text.slice(hit.end).match(/^\s*[,;]\s*(\p{L}[^,;\n]{2,40})[,;]/u)?.[1] ?? /* "RSD MAXI BEOGRAD.", samo velikim slovima */ text.slice(hit.end).match(/^\s+(\p{Lu}[\p{Lu}&'-]+(?:\s+[\p{Lu}\d&'-]+){0,3})(?=[\s.,;]|$)/u)?.[1] ?? '', shop = wallet ? nice(from) : nice(text.match(SHOP)?.[1] ?? (/kartic|card|karte|stanj|raspoloz/.test(plain(after)) ? '' : after)), title = /\p{L}{2}/u.test(shop) ? shop : tr('Plaćanje karticom');
  return { title, amount: hit.amount, cur: hit.cur, date: dayKey(new Date(m.at)), cat: catOf(shop), at: m.at, auto: true };
}
const near = (a: Spend | Omit<Spend, 'id'>, b: Spend | Omit<Spend, 'id'>) => a.amount === b.amount && a.cur === b.cur && ((a.bill || b.bill) ? a.date === b.date : !!a.auto && !!b.auto && Math.abs((a.at ?? 0) - (b.at ?? 0)) < 10 * 60e3);
/** Banka i novčanik umeju da jave isto plaćanje. */
export const already = (list: Spend[], s: Omit<Spend, 'id'>) => list.some(q => near(q, s));
/** Jednom promenjena grupa važi i za sledeći trošak istog naziva. */
export const addSpend = (list: Spend[], s: Spend): Spend[] => [...list, s.cat === catOf(s.title) ? { ...s, cat: learned(list, s.title) } : s].slice(-MOST);
/** Plaćen račun je i trošak. Bez iznosa, ili ako je već stigao iz poruke banke, nema šta da se upiše. */
export function billSpend(list: Spend[], b: Bill, now: Date, id: string): Spend | null {
  if (!b.amount) return null;
  const c = catOf(b.title), s: Spend = { id, title: b.title, amount: b.amount, cur: b.cur, date: dayKey(now), cat: c === 'ostalo' ? 'dom' : c, bill: true };
  return already(list, s) ? null : s;
}

const round = (n: number) => Math.round(n * 100) / 100;
export type Month = { key: string; cur: Currency; total: number; /** Ostale valute, bez preračunavanja. */ others: string[]; cats: { cat: Cat; sum: number; part: number }[]; /** Prethodni mesec do istog dana, da poređenje bude pošteno. */ before: number };
/** Zbir za mesec. `ago` je 0 za ovaj, 1 za prošli. */
export function monthOf(list: Spend[], now: Date, ago = 0, want?: Currency): Month {
  const start = new Date(now.getFullYear(), now.getMonth() - ago, 1), key = dayKey(start).slice(0, 7), prev = dayKey(new Date(start.getFullYear(), start.getMonth() - 1, 1)).slice(0, 7), mine = list.filter(s => s.date.startsWith(key));
  const n = new Map<Currency, number>(); for (const s of mine) n.set(s.cur, (n.get(s.cur) ?? 0) + 1);
  const cur = want ?? [...n].sort((a, b) => b[1] - a[1])[0]?.[0] ?? list.at(-1)?.cur ?? homeCur(), sum = (l: Spend[]) => round(l.reduce((a, s) => a + s.amount, 0)), own = mine.filter(s => s.cur === cur), total = sum(own), cut = ago ? '99' : pad(now.getDate());
  return { key, cur, total, others: CURRENCIES.filter(c => c !== cur && n.has(c)).map(c => money(sum(mine.filter(s => s.cur === c)), c)), before: sum(list.filter(s => s.cur === cur && s.date.startsWith(prev) && s.date.slice(8) <= cut)),
    cats: CATS.map(([cat]) => ({ cat, sum: sum(own.filter(s => s.cat === cat)) })).filter(c => c.sum > 0).sort((a, b) => b.sum - a.sum).map(c => ({ ...c, part: c.sum / total })) };
}
export type Left = { left: number; part: number; days: number; perDay: number };
/** Koliko je ostalo do limita i koliko je to dnevno do kraja meseca, uključujući danas. */
export function leftOf(m: Month, l: Limit, now: Date): Left | null {
  if (!(l.amount > 0) || m.cur !== l.cur) return null;
  const left = round(l.amount - m.total), days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate() + 1;
  return { left, part: Math.min(1, m.total / l.amount), days, perDay: left > 0 ? (l.cur === 'RSD' || l.cur === 'HUF' ? Math.floor(left / days / 10) * 10 : Math.floor(left / days)) : 0 };
}
export type Group = { cat: Cat; sum: number; /** Deo celog zbira, ili limita grupe kad ga ima. */ part: number; limit?: number; over: boolean };
/** Grupe za prikaz: sa potrošenim, i one sa limitom u kojima još nema troška. Limit važi samo u svojoj valuti. */
export function groupsOf(m: Month, g: Groups, cur: Currency): Group[] {
  const own = m.cur === cur ? g : {}, seen = new Set(m.cats.map(c => c.cat));
  return [...m.cats, ...CATS.filter(([k]) => (own[k] ?? 0) > 0 && !seen.has(k)).map(([cat]) => ({ cat, sum: 0, part: 0 }))].map(c => { const limit = own[c.cat]; return limit && limit > 0 ? { ...c, limit, part: Math.min(1, c.sum / limit), over: c.sum > limit } : { ...c, over: false }; });
}
const esc = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
/** Stranica od koje se pravi PDF sa troškovima meseca. Nazivi stižu i iz poruka banke, pa sve prolazi kroz `esc`. */
export function reportHtml(list: Spend[], m: Month, title: string, catName: (c: Cat) => string): string {
  const row = (...c: string[]) => `<tr>${c.map(v => `<td>${esc(v)}</td>`).join('')}</tr>`, mine = list.filter(s => s.date.startsWith(m.key)).sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
  return `<!doctype html><html><head><meta charset="utf-8"><style>@page{margin:18mm}body{font:14px -apple-system,Roboto,sans-serif;color:#1c1c1e;margin:0}h1{font-size:28px;margin:0}h2{font-size:17px;margin:26px 0 6px}table{width:100%;border-collapse:collapse}td{padding:7px 0;border-bottom:1px solid #ddd}td:last-child{text-align:right;white-space:nowrap}.sum{font-size:22px;margin:6px 0 0}</style></head><body><h1>${esc(title)}</h1><p class="sum">${esc([money(m.total, m.cur), ...m.others].join(' + '))}</p>
<h2>${esc(tr('Na šta ide'))}</h2><table>${m.cats.map(c => row(catName(c.cat), `${Math.round(c.part * 100)}%`, money(c.sum, m.cur))).join('')}</table>
<h2>${esc(tr('Svi troškovi'))}</h2><table>${mine.map(s => row(`${+s.date.slice(8)}. ${+s.date.slice(5, 7)}.`, s.title, catName(s.cat), money(s.amount, s.cur))).join('')}</table></body></html>`;
}
/** Prag koji je upravo pređen, da obaveštenje stigne jednom. */
export function crossed(before: number, after: number, l: Limit): 80 | 100 | null {
  if (!(l.amount > 0)) return null;
  return before < l.amount && after >= l.amount ? 100 : before < l.amount * 0.8 && after >= l.amount * 0.8 ? 80 : null;
}
export const byDay = (list: Spend[], max = 60): { key: string; rows: Spend[] }[] => {
  const by = new Map<string, Spend[]>(); for (const s of [...list].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, max)) by.set(s.date, [...(by.get(s.date) ?? []), s]);
  return [...by].map(([key, rows]) => ({ key, rows }));
};
export const leftText = (l: Left, cur: Currency): string => (l.left > 0 ? tr`Ostalo je ${money(l.left, cur)}, oko ${money(l.perDay, cur)} dnevno.` : l.left === 0 ? tr('Limit je potrošen.') : tr`Limit je pređen za ${money(-l.left, cur)}.`);
/** Odgovor asistenta na „koliko sam potrošio". */
export function spendAnswer(list: Spend[], limit: Limit, now: Date, when: 'danas' | 'mesec'): string {
  const m = monthOf(list, now, 0, limit.amount > 0 ? limit.cur : undefined), today = list.filter(s => s.date === dayKey(now) && s.cur === m.cur).reduce((a, s) => a + s.amount, 0);
  if (when === 'danas') return today ? tr`Danas je potrošeno: ${money(round(today), m.cur)}.` : tr('Danas nema upisanih troškova.');
  if (!m.total) return tr('Ovog meseca nema upisanih troškova.');
  const l = leftOf(m, limit, now); return [tr`Ovog meseca: ${[money(m.total, m.cur), ...m.others].join(' + ')}.`, l && leftText(l, m.cur)].filter(Boolean).join(' ');
}
