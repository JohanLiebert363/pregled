// Jedna rečenica za novije alate: „beba 120 ml”, „Maza 4,2 kg”, „došla sam na posao” i „koliko je sati u Tokiju?”. Na telefonu, bez AI-ja.
import { ahead, type Leave, left, nextAway } from './odmor.ts';
import { type Baby, isMeal, lastMeal, side, sumOf } from './beba.ts';
import { plain } from './assistant.ts';
import { addDays, dayKey, hhmm } from './brief.ts';
import { type Circle, named as inText, sinceTalk, toCall } from './krug.ts';
import { type Lents, lentText, outNow, whoHas } from './pozajmljeno.ts';
import { dueDay, type Plants, thirsty } from './biljke.ts';
import { balance, type Incomes, mainCur, moved } from './bilans.ts';
import { type Church, findFeast, foodOn, foodText, nextOf } from './crkva.ts';
import { dayMonth, daysTo as untilDay, inDays } from './dates.ts';
import { daysTo, type Papers } from './dokumenta.ts';
import { rows as urgentRows, type Urgent } from './hitno.ts';
import { plural, tr } from './i18n.ts';
import { type Loans, monthly, owed } from './kredit.ts';
import { due, type Home } from './kucni.ts';
import { CARE, type Care, type Pets, readKg, upcoming } from './ljubimci.ts';
import { left as toPayday, type Pay, round } from './plata.ts';
import type { Spend } from './troskovi.ts';
import { type Bill, type Currency, money } from './racuni.ts';
import { long, minutes, monthOf, running, type Work } from './radno.ts';
import { nextParty, parseGuests, type Parties, sum as countOf } from './proslava.ts';
import { goalOf, savedOf, type Savers } from './stednja.ts';
import { there, TOWNS } from './svet.ts';
import { type Times, today as inToday, week } from './projekti.ts';
import { type Body, n1, shift, signed, trend } from './telo.ts';
import { type Boards, inCol } from './tabla.ts';

const words = (t: string) => plain(t).split(/[^a-z0-9]+/).filter(w => w.length > 2);
/** Koliko se reči naziva čuje u pitanju, i kad je padež drugačiji: „Ani” je „Ana”, a „frižideru” je „frižider”. */
export const heard = (q: string, name: string) => { const said = words(q); return words(name).filter(w => { const stem = w.replace(/[aeiou]$/, ''); return said.some(s => s.startsWith(stem) && Math.abs(s.length - w.length) <= 2); }).length; };
export const best = <T>(q: string, l: T[], name: (t: T) => string): T | undefined => l.map(t => ({ t, n: heard(q, name(t)) })).filter(x => x.n).sort((a, b) => b.n - a.n)[0]?.t;

export type More = { papers: Papers; pets: Pets; baby: Baby; work: Work; loans: Loans; savers: Savers; home: Home; urgent: Urgent; leave: Leave; parties: Parties; boards: Boards; /** Valuta u kojoj se vode troškovi. */ cur: Currency; pay?: Pay; spends?: Spend[]; bills?: Bill[]; times?: Times; body?: Body; church?: Church; incomes?: Incomes; plants?: Plants; lents?: Lents; circle?: Circle };
export type Quick = { kind: 'beba'; k: 'leva' | 'desna' | 'flasica' | 'mokra' | 'puna' | 'san' | 'budna'; ml?: number } | { kind: 'ljubimac'; id: string; kg?: number; care?: Care } | { kind: 'smena'; what: 'dolazak' | 'odlazak' | 'pauza' } | { kind: 'kuca'; id: string } | { kind: 'meri'; /** Bez ovoga se zaustavlja. */ id?: string } | { kind: 'tabla'; id: string; t: string } | { kind: 'gost'; id: string; l: { name: string; n: number }[]; s: 'dolazi' | 'ne' };
const BABY: [RegExp, Exclude<Quick & { kind: 'beba' }, never>['k']][] = [[/\b(?:probudi\w*|budna|budan|woke|awake|wach|aufgewacht|felebredt)\b/, 'budna'], [/\b(?:zaspa\w*|spava|asleep|sleeping|eingeschlafen|schlaft|elaludt|alszik)\b/, 'san'], [/\b(?:puna|kaki\w*|dirty|poop\w*|volle)\b/, 'puna'], [/\b(?:mokra|pisk\w*|wet|nasse?|pisis)\b/, 'mokra'], [/\b(?:leva|levu|left|links|linke|bal)\b/, 'leva'], [/\b(?:desna|desnu|right|rechts|rechte|jobb)\b/, 'desna']];
const NEED: [RegExp, Care][] = [[/vakcin|vaccin|impf|oltas/, 'vakcina'], [/buv|krpelj|flea|tick|floh|zeck|bolha|kullancs/, 'buve'], [/glist|worm|wurm|fereg/, 'gliste'], [/veterinar|\bvet\b|tierarzt|allatorvos/, 'veterinar'], [/nokt|nail|krall|karom/, 'nokti'], [/kupan|okupan|\bbath|gebadet|furd/, 'kupanje']];
/** Samo cela rečenica. „Kraj posla u 16h” i „beba kod doktora u 10” ostaju obične obaveze. */
export function quick(text: string, { pets, baby, chores, boards, parties, timed }: { timed?: { id: string; title: string }[]; pets?: Pets; baby?: string; chores?: { id: string; title: string }[]; boards?: { id: string; title: string }[]; parties?: { id: string; title: string }[] }): Quick | null {
  const t = text.trim().replace(/[.!]+$/, ''), q = plain(t);
  if (/^(?:(?:stigla?o?|dosao|dosla|dosla je|dosao je|evo me)(?: sam)?|pocinjem|krecem)(?: sa?)? (?:na posao|na poslu|da radim|poslom)$|^(?:dolazak na posao|clock in|clocked in|i'?m at work|einstempeln|ich bin (?:bei|auf) der arbeit|munkaba ertem|megerkeztem a munkaba)$/.test(q)) return { kind: 'smena', what: 'dolazak' };
  if (/^(?:kraj posla|gotov[ao]? (?:sam )?sa? posl(?:om|a)|(?:idem|odlazim|izasla?o? sam|izasao sam) s(?:a)? posla|clock out|clocked out|done with work|ausstempeln|feierabend|vegeztem a munkaval)$/.test(q)) return { kind: 'smena', what: 'odlazak' };
  if (/^(?:pauza na poslu|kraj pauze|work break|arbeitspause|munkaszunet)$/.test(q)) return { kind: 'smena', what: 'pauza' };
  if (timed?.length) {
    if (/^(?:stani|zaustavi|prekini|stop)(?: (?:merenje|vreme|stopericu|tracking|timing|messung|zeitmessung))$|^(?:zeit(?:messung)? stoppen|meres vege)$/.test(q)) return { kind: 'meri' };
    const go = q.match(/^(?:meri|krecem sa?|pocinjem sa?|track|start tracking|miss|merd)\s+(.+)$/), on = go && timed.find(x => plain(x.title) === go[1].trim()) || go && !/\d/.test(go[1]) && best(go[1], timed, x => x.title); if (on) return { kind: 'meri', id: on.id };
  }
  const name = baby && plain(baby).trim(), who = q.match(/^(?:beba|baby|baba)\b[\s:,]*/)?.[0] ?? (name && name.length > 1 && q.startsWith(`${name} `) ? `${name} ` : null);
  if (who && !/\bu \d|\d\s*h\b|:\d\d|sutra|danas u|tomorrow|morgen|holnap/.test(q.slice(who.length))) {
    const rest = q.slice(who.length), ml = rest.match(/^(?:(?:popi\w*|jela|jeo|pila|pio|flasica|bottle|flaschchen|cumisuveg|drank|trank|ivott)\s+)*(\d{1,3})\s*ml(?:\s+(?:mleka|milk|milch|tej))?$/); if (ml && +ml[1] >= 5 && +ml[1] <= 400) return { kind: 'beba', k: 'flasica', ml: +ml[1] };
    const hit = rest.split(/\s+/).length <= 4 ? BABY.find(([rx]) => rx.test(rest)) : undefined; if (hit) return { kind: 'beba', k: hit[1] };
  }
  for (const p of pets?.list ?? []) { const n = plain(p.name).trim(); if (!n || !(q.startsWith(`${n} `) || q.startsWith(`${n}:`))) continue;
    const rest = t.slice(n.length).replace(/^[\s:,]+/, '').replace(/^(?:ima|je|teška|težak|weighs|wiegt)\s+/i, ''), kg = /kg$/i.test(rest) ? readKg(rest) : null; if (kg) return { kind: 'ljubimac', id: p.id, kg };
    const care = NEED.find(([rx]) => rx.test(plain(rest))); if (care && /^(?:dobi|primi)|\b(?:uradjen\w*|danas|gotovo|done|today|heute|erledigt|kesz|ma)$/.test(plain(rest).replace(/đ/g, 'dj')) && !/\d/.test(rest)) return { kind: 'ljubimac', id: p.id, care: care[1] }; }
  const card = t.match(/^(?:na tablu|tabla|board|tafel|auf die tafel|tábla)\s+([^:]+?)\s*:\s*(\S.*)$/iu), b = card && boards?.find(x => plain(x.title) === plain(card[1])); if (b) return { kind: 'tabla', id: b.id, t: card[2] };
  // „Ana i Marko dolaze na slavu”: samo kad proslava sa tim nazivom postoji.
  const come = t.match(/^(.+?)\s+(ne\s+)?(?:dolaz[ie]|stižu|stiže)\s+(?:na|kod)\s+(.+)$/iu) ?? t.match(/^(.+?)\s+(?:is|are)\s+(not\s+)?coming\s+to\s+(?:the\s+|my\s+)?(.+)$/iu) ?? (() => { const d = t.match(/^(.+?)\s+komm(?:t|en)\s+(nicht\s+)?(?:zum|zur)\s+(.+)$/iu); return d; })();
  if (come && !/\d|sutra|danas|tomorrow|morgen/i.test(come[3])) { const p = parties && best(come[3], parties, x => x.title), l = p ? parseGuests(come[1]) : []; if (p && l.length) return { kind: 'gost', id: p.id, l, s: come[2] ? 'ne' : 'dolazi' }; }
  const m = t.match(/^(?:urađeno|uradjeno|obavljeno|done|erledigt|kész)\s*:?\s+(.+)$/i), c = m && chores?.find(x => plain(x.title) === plain(m[1])); return c ? { kind: 'kuca', id: c.id } : null;
}

const h = (min: number) => (Math.round(min) < 60 ? `${Math.round(min)} min` : long(min)), ago = (t: number, now: Date) => tr`pre ${h(Math.max(0, (now.getTime() - t) / 6e4))}`;
/** `q` je već bez kvačica i malim slovima. Zove se samo za pitanja. */
export function moreAnswer(q: string, v: More, now: Date): string | null {
  const today = dayKey(now);
  if (/\bsati\b|vreme je (?:u|na)\b|\btime\b.*\bin\b|spat ist es|uhrzeit|\bora van\b|hany ora/.test(q)) {
    const where = q.replace(/\b(?:koliko|kolko|sati|sata|sada?|vreme|time|uhr|spat|hany|ora)\b/g, ' '), t = TOWNS.map(x => ({ x, n: Math.max(...[x.name, tr(x.name)].map(w => heard(where, w.replace(/^(?:Sao|São|Los|New) /, '')))) })).filter(x => x.n).sort((a, b) => b.n - a.n)[0]?.x, w = t && there(t.zone, now.getTime());
    if (t && w) return `${tr(t.name)}: ${String(w.h).padStart(2, '0')}:${String(w.m).padStart(2, '0')}${w.day ? `, ${w.day > 0 ? tr('sutra') : tr('juče')}` : ''}.`;
  }
  if (/\bodmor\w*|godisnj\w*|neradn\w*|praznik\w*|praznic\w*|vacation|holiday|time off|urlaub|feiertag|szabadsag|unnepnap/.test(q) && !/put|hotel|trip|reise|utaz/.test(q) && v.leave.land !== null) {
    if (/neradn|prazni|holiday|feiertag|unnepnap/.test(q)) { const l = ahead(v.leave, now, 3); return l.length ? `${l.map(h => `${h.name}, ${dayMonth(h.date)}`).join('; ')}.` : null; }
    const a = nextAway(v.leave, now), n = left(v.leave, now.getFullYear()); return [tr`Odmora ostalo: ${plural(n, 'dan', 'dana', 'dana')}.`, a ? (a.from <= today ? tr`Odmor traje do ${dayMonth(a.to)}.` : tr`Sledeći odmor je ${dayMonth(a.from)}.`) : ''].filter(Boolean).join(' ');
  }
  if (v.pay && /(?:smem|mogu|mozemo|ostalo|ostaje|imam jos).*(?:potros|trosim|do plate)|do plate|safe to spend|(?:can|may) i spend|left .*payday|until payday|darf ich .*ausgeben|kann ich .*ausgeben|bis zum gehalt|elkolthetek|fizetesig/.test(q)) {
    const p = toPayday(v.pay, v.spends ?? [], v.bills ?? [], now), m = (n: number) => money(round(n, v.pay!.cur), v.pay!.cur);
    if (p) return p.left < 0 ? tr`Do plate nedostaje ${m(-p.left)}.` : `${p.today < 0 ? tr`Danas je otišlo ${m(-p.today)} više od današnjeg dela.` : tr`Danas još možeš ${m(p.today)}.`} ${tr`Do plate, ${dayMonth(p.next)}, ostaje ${m(p.left)}.`}`;
  }
  if (v.times?.list.length && /kolik|how (?:much|long|many)|wie (?:viel|lange)|menny/.test(q) && !/kost|dinar|evr|\beur|cost|novc|duguj|money|geld/.test(q)) {
    const p = best(q, v.times.list, x => x.name); if (p) { const day = /danas|today|heute|\bma\b/.test(q), w = day ? inToday(v.times, now) : week(v.times, now, /prosl|last|letzt|mult/.test(q) ? 1 : 0), n = h(w.list.find(x => x.p.id === p.id)?.min ?? 0); return day ? tr`${p.name}: danas ${n}.` : /prosl|last|letzt|mult/.test(q) ? tr`${p.name}: prošle nedelje ${n}.` : tr`${p.name}: ove nedelje ${n}.`; }
  }
  if (v.incomes?.list.length && /zaradi|prihod|\busted|\bbilans|ostalo (?:mi )?(?:je )?(?:novca|para)|(?:novca|para) (?:mi )?(?:je )?osta|\bearn|\bincome|\bsaved?\b|balance|verdien|einnahm|gespart|bilanz|kerest|bevetel|sporol/.test(q) && !/stednj|cilj|goal/.test(q)) {
    const c = mainCur(v.incomes, v.spends ?? [], v.cur), last = /prosl|last|letzt|mult/.test(q), b = balance(v.incomes, v.spends ?? [], last ? moved(today.slice(0, 7), -1) : today.slice(0, 7), c, now), m = (n: number) => money(n, c);
    return `${last ? tr('Prošli mesec') : tr('Ovaj mesec')}: ${tr`stiglo ${m(b.in)}, otišlo ${m(b.out)}`}, ${b.left < 0 ? tr`a otišlo je više za ${m(-b.left)}` : tr`ostaje ${m(b.left)}`}.`;
  }
  if (v.plants?.list.length && /zali[vtj]|zedn|biljk|cvec|\bwater(?:ed|ing)?\b|\bplants?\b|pflanz|giess|gegossen|blumen|noveny|virag|ontoz/.test(q)) {
    const p = best(q, v.plants.list, x => x.name), l = thirsty(v.plants, now); if (p) { const d = dueDay(p, now); return `${p.name}: ${d <= today ? tr('danas zalij') : tr`zalij ${dayMonth(d)}`}${p.log.length ? `, ${tr`zalivena ${dayMonth(p.log.at(-1)!)}`}` : ''}.`; }
    return l.length ? `${tr('Danas zalij')}: ${l.map(x => x.name).join(', ')}.` : `${tr('Danas niko nije žedan')}.`;
  }
  if (v.lents?.list.some(l => !l.done) && /pozajm|posudj|\bkod (?:koga|mene|m\w+|n\w+)\b|\b(?:ko|kome) (?:ima|mi|sam)\b|\bvrat(?:i|im|io|ila|iti)\b|\blent\b|\bborrow|\bwho has\b|verliehen|geliehen|\bwer hat\b|kolcson|kinel/.test(q)) {
    const all = outNow(v.lents, now), hit = whoHas(q, v.lents, now), l = hit.length ? hit : /pozajm|posudj|lent|borrow|verlieh|gelieh|kolcson/.test(q) ? all : []; if (l.length) return l.slice(0, 5).map(x => `${x.what}: ${lentText(x, now)}.`).join(' ');
  }
  if (v.circle?.list.length && /\bjavi(?:m|ti|o|la)?\b|\bcu(?:o|la|li|jem|ti)\b|\bzovem\b|\bpozovem\b|kontakt|call|\btalk|in touch|anruf|melden|gesprochen|hivj|beszelt/.test(q) && /\bkome?\b|\bsa? kim\b|\bkada?\b|\bwho\b|\bwhen\b|\bwem\b|\bwen\b|\bwann\b|\bkit\b|\bkinek\b|\bmikor\b|\bkivel\b/.test(q)) {
    const one = v.circle.list.find(f => inText(q, [f]).length); if (one) { const n = sinceTalk(one, now); return `${one.name}: ${n === null ? tr('još nema upisanog razgovora') : n === 0 ? tr('razgovor je bio danas') : tr`poslednji razgovor pre ${plural(n, 'dan', 'dana', 'dana')}`}.`; }
    const l = toCall(v.circle, now); return l.length ? `${tr('Javi se')}: ${l.slice(0, 5).map(f => f.name).join(', ')}.` : `${tr('Sa svima si u toku')}.`;
  }
  const rite = v.church?.side; if (rite) {
    if (/\bposn|\bposti(?:m|s|mo|te)?\b|\bpost\b|mrsn|\bfast(?:ing)?\b|fasten|\bbojt/.test(q) && !/sati|hours|stunden|traje|poci|zavrs|kraj|\bkada?\b|\bwhen\b|\bwann\b/.test(q)) { const k = /sutra|tomorrow|morgen|holnap/.test(q) ? dayKey(addDays(now, 1)) : today, e = foodOn(rite, k); return `${k === today ? tr('Danas') : tr('Sutra')}: ${foodText(e)}.`; }
    const f = /\bslav[aue]\b/.test(q) && v.church!.slava ? nextOf(rite, v.church!.slava, now) : /kad|when|wann|mikor|koliko/.test(q) ? findFeast(rite, q, now) : undefined; if (f) return `${tr(f.name)}: ${dayMonth(f.date)} ${f.date.slice(0, 4)}, ${inDays(untilDay(f.date, now))}.`;
  }
  const party = (best(q, v.parties.list.filter(p => p.date >= today), p => p.title) ?? (/\bgost|\bguests?\b|\bgaste?n?\b|vendeg|proslav|party|feier\b|zabav/.test(q) ? nextParty(v.parties, now) : undefined));
  if (party) {
    const c = countOf(party), wait = party.guests.filter(g => g.s === 'pozvan');
    if (/odgovor|potvrd|answer|replied|geantwortet|valaszol/.test(q)) return wait.length ? tr`${party.title}: čeka se odgovor od: ${wait.slice(0, 12).map(g => g.name).join(', ')}.` : tr`${party.title}: svi su odgovorili.`;
    if (/kosta|trosak|troskov|potros|novca|cost|spen[dt]|kostet|ausgab|kerul|koltseg/.test(q) && party.costs.length) return `${party.title}: ${money(c.cost, v.cur)}.`;
    if (/gost|dolaz|guest|coming|gast|komm|vendeg|jon/.test(q) && party.guests.length) return tr`${party.title}: dolazi ${plural(c.yes, 'osoba', 'osobe', 'osoba')}, čeka se ${c.wait}.`;
  }
  const board = v.boards.list.length && /\btabl[aieu]\b|\bboard\b|\btafel\b|\btabla[nt]?\b/.test(q) ? best(q.replace(/\b(?:tabl\w*|board|tafel)\b/g, ' '), v.boards.list, x => x.title) ?? (v.boards.list.length === 1 ? v.boards.list[0] : undefined) : undefined;
  if (board) { const on = inCol(board, 1), next = inCol(board, 0); return `${board.title}: ${on.length ? tr`radi se ${on.slice(0, 5).map(x => x.t).join(', ')}` : tr('ništa nije započeto')}${next.length ? `. ${tr`Sledeće: ${next[0].t}`}` : ''}.`; }
  if (/istic|vazi|expire|valid|ablauf|lauft|gultig|lejar|ervenyes/.test(q)) { const p = best(q, v.papers.list, x => x.title), n = p ? daysTo(p, now) : 0, on = p && `${dayMonth(p.until)} ${p.until.slice(0, 4)}`; if (p && on) return n < 0 ? tr`${p.title}: isteklo ${on}.` : tr`${p.title}: važi do ${on}.`; }
  if (/krvn|blood type|blutgruppe|vercsoport/.test(q) && v.urgent.blood) return `${urgentRows({ blood: v.urgent.blood, people: [] })[0].join(': ')}.`;
  const named = v.baby.name?.trim(), child = /\bbeb[aeiu]\b|\bbaby\b|\bbaba\b/.test(q) || (!!named && heard(q, named) > 0);
  if (child && v.baby.list.length + +!!v.baby.sleep) {
    const s = sumOf(v.baby, today, now.getTime());
    if (/spava|san\b|zasp|sleep|schlaf|schlaft|alszik|aludt/.test(q)) return `${v.baby.sleep ? `${tr`Spava od ${hhmm(v.baby.sleep)}`}. ` : ''}${tr`Danas: ${h(s.sleep)}`}.`;
    if (/pelen|nappy|nappies|diaper|windel/.test(q)) return tr`Danas pelena: ${s.wet + s.full}.`;
    const e = lastMeal(v.baby); if (e && isMeal(e.k) && /\bje(?:la|o|de)\b|obrok|doji|hran|mlek|pi(?:la|o)\b|eat|ate|fed|feed|drink|gegess|getrunk|gefutt|evett|ivott/.test(q)) { const next = side(v.baby); return [tr`Poslednji obrok: ${hhmm(e.t)}, ${ago(e.t, now)}.`, tr`Danas obroka: ${s.meals}${s.ml ? `, ${s.ml} ml` : ''}.`, next && tr`Na redu je ${next === 'leva' ? tr('leva') : tr('desna')} strana.`].filter(Boolean).join(' '); }
  }
  const pet = best(q, v.pets.list, p => p.name);
  if (pet) { const all = upcoming({ list: [pet] }, now), need = NEED.find(([rx]) => rx.test(q)), l = need ? all.filter(x => x.k === need[1]) : all.slice(0, 3); if (/tezin|tesk|tezak|kg|kilogram|weigh|wieg|suly/.test(q) && pet.kg.length) return `${pet.name}: ${String(pet.kg.at(-1)!.v).replace('.', ',')} kg, ${dayMonth(pet.kg.at(-1)!.d)}.`; if (l.length) return `${pet.name}: ${l.map(x => `${tr(CARE[x.k][0])} ${x.left < 0 ? tr`kasni ${plural(-x.left, 'dan', 'dana', 'dana')}` : dayMonth(x.day)}`).join(', ')}.`; }
  const kg = v.body && /tezin|kilaz|\bteska?k?\b|weigh|gewicht|wiege|suly/.test(q) ? trend(v.body, 'tezina').at(-1) : undefined; if (kg) { const m = shift(v.body!, 'tezina', 30, now); return [tr`Težina: ${n1(kg.v)} kg, ${dayMonth(kg.d)}.`, m !== null && tr`Za 30 dana: ${signed(m)} kg.`].filter(Boolean).join(' '); }
  if (/\bradi(?:o|la)\b|radnih sati|sati rada|hours .*work|work.* hours|gearbeitet|dolgoztam/.test(q) && v.work.list.length && !/vezb|trening/.test(q)) {
    if (/danas|today|heute|\bma\b/.test(q)) { const n = v.work.list.filter(t => dayKey(new Date(t.from)) === today).reduce((a, t) => a + minutes(t, now.getTime()), 0); return tr`Danas na poslu: ${h(n)}.`; }
    const m = monthOf(v.work, now, /prosl|last|letzt|mult/.test(q) ? 1 : 0), on = running(v.work); return `${tr`Na poslu: ${h(m.min)}, dana ${m.days}.`}${m.sum ? ` ${tr`Zarada: ${money(Math.round(m.sum), v.work.cur ?? 'RSD')}.`}` : ''}${on ? ` ${tr`Na poslu od ${hhmm(on.from)}`}.` : ''}`;
  }
  if (/kredit|\brat[aeu]\b|banci|\bloan|darlehen|\bhitel/.test(q) && v.loans.list.length) { const one = best(q, v.loans.list, x => x.title), l = (one ? [one] : v.loans.list).filter(x => owed(x, now) > 0); return l.length ? l.slice(0, 4).map(x => tr`${x.title}: rata ${money(monthly(x), x.cur)}, još ${money(owed(x, now), x.cur)}.`).join(' ') : tr('Sve je otplaćeno.'); }
  if (/usted|stednj|skupi|kovert|\bsaved?\b|savings|gespart|sparen|megtakarit|gyujt/.test(q) && v.savers.list.length) { const one = best(q, v.savers.list, x => x.title) ?? (v.savers.list.length === 1 ? v.savers.list[0] : undefined); return (one ? [one] : v.savers.list.slice(0, 4)).map(x => `${x.title}: ${tr`${money(savedOf(x), x.cur)} od ${money(goalOf(x), x.cur)}`}.`).join(' '); }
  if (/(?:u kuci|kucn|da (?:sredim|ocistim|pocistim)|chores?|clean|putzen|haushalt|takarit|hazimunka)/.test(q) && v.home.list.length) { const l = due(v.home, now); return l.length ? tr`Na redu u kući: ${l.slice(0, 5).map(c => c.title).join(', ')}.` : tr('U kući je sve sređeno.'); }
  return null;
}
