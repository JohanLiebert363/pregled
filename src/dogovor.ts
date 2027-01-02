// Iz poruke ili mejla izdvaja dogovor: šta, kog dana i u koliko. Radi na telefonu, bez interneta i bez AI-ja.
// Poruku piše neko drugi, pa iz nje može da nastane samo stavka u rasporedu. Nikad komanda.
import { latin, plain } from './assistant.ts';
import { addDays, dayKey, pad, type Task } from './brief.ts';
import { findDate, nextKey } from './dates.ts';
import { toSerbian } from './govor.ts';
import { type Lang, lang } from './i18n.ts';
import { cleanText } from './unos.ts';

export type Message = { app: string; from: string; text: string; at: number; kind?: 'poruka' | 'mejl' | 'poziv' | 'placanje' };
/** `sure`: jasan dogovor, upisuje se sam. Ostalo se samo predloži. */
export type Plan = Omit<Task, 'id'> & { sure: boolean };

const W = (s: string) => new RegExp(`(?:^|[^a-z])(?:${s})`);
/** Reči za susret ili termin, bez kvačica, na svim jezicima aplikacije. */
const MEET = W('date(?![a-z])|dinner|lunch|breakfast|brunch|coffee|drinks|party|meet|movie|cinema|gym(?![a-z])|appointment|doctor|dentist|interview|flight|exam(?![a-z])|class(?![a-z])|lesson|concert|wedding|haircut|practice|rehearsal|deadline|hang ?out|see you|come (?:over|by|to|at|here)|pick (?:you|me|us|him|her|them|up)|(?:my|your|our) (?:house|place|flat|apartment|home)|let\'?s |birthday'
  + '|sastan|sastaj|ruca[jkm]|rucak|vecer(?:a(?![a-z])|u(?![a-z])|amo)|dorucak|kaf[aeu]|pic[aeu](?![a-z])|zurk|bioskop|utakmic|trening|teretan|zubar|doktor|lekar|ispit|intervju|vidimo se|nadjemo se|nadjimo se|nalazimo se|dodji|dodjes|dodjite|svrati|kod (?:mene|tebe|nas|vas)|cekam te|cekamo te|pokupi|idemo|prob[aeu](?![a-z])|koncert|svadb|rodjendan|slav[aeu](?![a-z])|dejt|sudar(?![a-z])|cas(?![a-z])|let(?![a-z])|termin'
  + '|treffen|abendessen|mittagessen|fruhstuck|kaffee|kino|arzt|zahnarzt|bei (?:mir|dir|uns)|komm(?![a-z])|sehen uns|prufung|unterricht|besprechung|hole? dich'
  + '|talalkoz|randi|vacsora|ebed|kave|buli|mozi|orvos|nalam|nalad|nalunk|gyere|varlak|edzes|vizsga|megbeszel|ertekezlet|idopont');
/** Odbijanje, otkazivanje i prošlost. */
const OFF = W('can\'?t (?!wait)|cannot|cancel|not coming|won\'?t (?:make|be|come)|postpone|yesterday|last (?:night|week)|was (?:at|there)|ne mogu|necu|nemoj|otkaz|odlaz|odloz|ne dolaz|juce|sinoc|bio sam|bila sam|bilo je|kann nicht|abgesagt|absagen|gestern|nem tudok|lemond|tegnap|elmarad');
/** Reklame, kodovi i računi: vreme u njima nije dogovor. */
const JUNK = W('unsubscribe|newsletter|% off|sale(?![a-z])|promo|coupon|discount|verification|one.time|otp(?![a-z])|kod(?: je)?:|jednokratn|popust|akcij|rasprodaj|odjav|rabatt|gutschein|abmelden|kedvezmeny|akcio|leiratkoz');
const PM = /tonight|evening|afternoon|night|uvece|veceras|vecer|popodne|po podne|abend|nachmittag|este|delutan|dinner|party|zurk|movie|cinema|bioskop|kino|mozi|drinks|vacsora|buli|\d\s?p\.?m/, AM = /\bmorning|ujutru|ujutro|jutr[aou]|breakfast|dorucak|fruh|reggel|\d\s?a\.?m\b/;
const DAYS = ['ne', 'po', 'ut', 'sr', 'ce', 'pe', 'su'];

type When = { key?: string; time?: string; rest: string };
/** Dan i vreme iz rečenice koja je već prevedena na srpske oblike. */
function when(text: string, now: Date, exact: boolean, pm: boolean): When {
  let s = ` ${text} `, key: string | undefined, time: string | undefined;
  const cut = (hit: string) => { s = s.replace(hit, ' '); };
  const rel = s.match(/\sza\s+(?:(pola)\s+sata|(\d{1,3})\s*(min\w*|h|sat[ai]?)|(?:1\s+)?sat)(?=[\s,.!?])/i);
  if (rel) {
    const n = rel[1] ? 30 : rel[2] ? +rel[2] * (/^min/i.test(rel[3]) ? 1 : 60) : 60, d = new Date(now.getTime() + n * 60e3); cut(rel[0]);
    return { key: dayKey(d), time: `${pad(d.getHours())}:${pad(d.getMinutes())}`, rest: s };
  }
  for (const [re, n] of [[/\sprekosutra(?=[\s,.!?])/i, 2], [/\ssutra(?=[\s,.!?])/i, 1], [/\s(?:danas|ve[čc]eras)(?=[\s,.!?])/i, 0]] as const) { const m = s.match(re); if (m && !key) { key = dayKey(addDays(now, n)); cut(m[0]); } }
  const on = key ? null : s.match(/\su\s+(ponedeljak|utorak|sred[ua]|[čc]etvrtak|petak|subot[ua]|nedelj[ua])(?=[\s,.!?])/i);
  if (on) { key = dayKey(addDays(now, (DAYS.indexOf(on[1].toLowerCase().replace('č', 'c').slice(0, 2)) - now.getDay() + 7) % 7 || 7)); cut(on[0]); }
  const f = key ? null : findDate(s);
  if (f) { key = f.year ? dayKey(new Date(f.year, f.m - 1, f.d)) : nextKey(`${pad(f.m)}-${pad(f.d)}`, now); s = f.rest; }
  const half = s.match(/\s(?:u|oko)?\s*pola\s+(\d{1,2})(?=[\s,.!?])/i), noon = s.match(/\s(?:u|oko)\s+(podne|pono[ćc])(?=[\s,.!?])/i);
  const m = half ?? noon ?? s.match(/\s(?:(?:u|oko|od|do)\s+)?([01]?\d|2[0-3])(?::([0-5]\d)(?:\s?h)?|\s?h(?:\s?([0-5]\d))?|\s?(?:sati|sata|[čc]asova))(?=[\s,.!?)-])/i)
    ?? s.match(/\s(?:u|oko)\s+([01]?\d|2[0-3])\.([0-5]\d)(?=[\s,!?)]|\.\s)/i) ?? s.match(/\s(?:u|oko)\s+([01]?\d|2[0-3])(?=\s*(?:[,.!?)]|$|\s))(?!\s*(?:%|€|\$|eur|din|rsd|huf|ft|km|min|dan|\d|\.\s?\d))/i);
  if (m) {
    let h = half ? (+half[1] + 23) % 24 : noon ? (/podne/i.test(noon[1]) ? 12 : 0) : +m[1]; const min = half ? 30 : noon ? 0 : +(m[2] ?? m[3] ?? 0);
    // „U 7” bez jutra i večeri: za dogovor je to skoro uvek 19 časova. Pre podne počinje od 8.
    if (!noon && h > 0 && h < 12 && !exact && !/^\D*0\d/.test(m[0]) && (pm || h < 8)) h += 12;
    time = `${pad(h)}:${pad(min)}`; cut(m[0]);
  }
  return { key, time, rest: s };
}
const FILL = /^(?:hey|hi|hello|ok(?:ay)?|so|babe|baby|love|honey|zdravo|[ćc]ao|ej|e|pa|dakle|ljubavi|du[šs]o|srce|brate|hallo|schatz|szia|dr[aá]g[aá]m)(?=[\s,.!]|$)[\s,.!]*/i;
const tidy = (s: string) => { let t = s.replace(/https?:\/\/\S+/g, ' ').replace(/\s+/g, ' ').replace(/\s+([,.!?])/g, '$1').trim(); for (let i = 0; i < 3; i++) t = t.replace(FILL, ''); return t.replace(/^[\s,.:;!?-]+|(?:[\s,.:;!?(-]|\s(?:u|at|um|on|oko|around))+$/gi, '').trim(); };
const short = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, n).replace(/\s+\S*$/, '')}…`);

export function readPlan(m: Message, now: Date): Plan | null {
  const text = latin(cleanText(m.text, true)).slice(0, 2000).replace(/@\s?(?=\d)/g, 'at ').replace(/\b(?:around|about|by)\s+(?=\d)/gi, 'at ').replace(/(\d)\s?-?ish\b/gi, '$1'), low = plain(text);
  if (!text.trim() || JUNK.test(low) || OFF.test(low)) return null;
  const parts = text.replace(/([^\d\s][.!?])\s+/g, '$1\n').split('\n').map(s => s.trim()).filter(Boolean), exact = /\d\s?[ap]\.?m\b/.test(low) || (AM.test(low) && !PM.test(low)), pm = PM.test(low);
  const sent = new Date(m.at || now.getTime()), langs = [...new Set<Lang>([lang(), 'sr', 'en', 'de', 'hu'])];
  let best: { w: When; part: string; day?: string } | null = null, score = 0;
  for (const l of langs) {
    const all = parts.map(p => when(toSerbian(p, false, l), sent, exact, pm)), i = all.findIndex(w => w.time), j = all.findIndex(w => w.key), k = i >= 0 ? i : j;
    if (k < 0) continue;
    const day = all[k].key ?? all.find(w => w.key)?.key, n = (i >= 0 ? 2 : 0) + (day ? 1 : 0);
    if (n > score) { score = n; best = { w: all[k], part: parts[k], day }; }
  }
  if (!best) return null;
  const meet = MEET.test(low), { time } = best.w; let date = best.day ?? dayKey(sent);
  if (!time && !meet) return null; // samo „sutra” bez ičega nije dogovor
  const at = (key: string) => { const [y, mo, d] = key.split('-').map(Number), [h, mi] = (time ?? '23:59').split(':').map(Number); return new Date(y, mo - 1, d, h, mi).getTime(); };
  if (!best.day && at(date) <= sent.getTime()) date = dayKey(addDays(sent, 1)); // „u 12” poslato u 23h je za sutra
  if (at(date) <= now.getTime()) return null;
  // Ime je rečenica sa vremenom, bez samog vremena. Ako u njoj nema ničega, uzima se ona sa dogovorom.
  const other = parts.find(p => p !== best!.part && MEET.test(plain(p)));
  let title = tidy(best.w.rest); if ((title.match(/\p{L}/gu)?.length ?? 0) < 3 || (other && !MEET.test(plain(title)))) title = other ? tidy(when(toSerbian(other), sent, exact, pm).rest) : title;
  if ((title.match(/\p{L}/gu)?.length ?? 0) < 3) title = m.from;
  if (!title) return null;
  const sure = !!time && meet && !/\?/.test(m.text) && (m.kind !== 'mejl' || !!best.day);
  return { title: short(title[0].toUpperCase() + title.slice(1), 70), date, ...(time ? { time, remind: [60] } : {}), done: false, note: short([m.from, m.app].filter(Boolean).join(', '), 60), sure };
}
/** Isti dogovor iz dve poruke ili iz ponovljenog obaveštenja se ne upisuje dva puta. */
export const known = (tasks: Task[], p: Pick<Plan, 'date' | 'time' | 'title' | 'note'>) => tasks.some(t => t.date === p.date && t.time === p.time && (t.title === p.title || (!!p.note && t.note === p.note)));

/** Propušten poziv ili pošiljka. Prikaže se u pregledu, a nestaje posle dva dana. */
export type Ping = { id: string; kind: 'poziv' | 'paket'; text: string; from: string; at: number };
const PARCEL = W('paket(?!ic)|posiljk|isporu[ck]|kurir|parcel|your (?:package|order|delivery)|out for delivery|deliver(?:y|ed)|courier|shipment|sendung|lieferung|zustellung|csomag|futar|kezbesit');
const MISSED = W('missed|propusten|verpasst|entgangen|nem fogadott');
export function readPing(m: Message): Omit<Ping, 'id'> | null {
  const text = latin(cleanText(m.text, true)).replace(/\s+/g, ' ').trim(), from = latin(cleanText(m.from)).trim(), low = plain(text);
  if (m.kind === 'poziv') {
    // Neki telefoni ime pišu u naslov, a neki u tekst uz naslov „Propušten poziv”.
    const swap = MISSED.test(plain(from)), who = swap ? text : from;
    return who && (swap || MISSED.test(low) || !text) ? { kind: 'poziv', from: short(who, 60), text: '', at: m.at } : null;
  }
  return PARCEL.test(low) && !/unsubscribe|newsletter|popust|% off|sale(?![a-z])/.test(low) ? { kind: 'paket', from: short([from, m.app].filter(Boolean).join(', '), 60), text: short(text.replace(/https?:\/\/\S+/g, '').trim(), 160), at: m.at } : null;
}
