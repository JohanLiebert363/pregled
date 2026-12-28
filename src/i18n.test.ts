import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { understand } from './assistant.ts';
import { atTime, dayKey, hourLabel, longDate, parseTask, weatherLine } from './brief.ts';
import { parseSpecial } from './dates.ts';
import { cyrillic, type Lang, plural, setLang, tr, words } from './i18n.ts';
import { splitItems } from './shop.ts';

afterEach(() => setLang('sr'));
const now = new Date(2026, 11, 28, 10, 0), K = '2026-12-28', TOM = '2026-12-29'; // ponedeljak
const each = (f: (l: Lang) => void) => (['en', 'de', 'hu'] as Lang[]).forEach(l => { setLang(l); f(l); });

test('svaki prevod je potpun i ima ista mesta za podatke', () => {
  const holes = (s: string) => [...new Set(s.match(/\{\d\}/g))].sort().join();
  assert.ok(words().size > 300);
  for (const [k, v] of words()) { assert.equal(v.length, 3, k); for (const s of v) { assert.ok(s, k); if (!k.startsWith('Na spisku {0}')) assert.equal(holes(s), holes(k), k); } }
});
test('prevod, ćirilica i množina', () => {
  assert.equal(tr('Vreme#sat'), 'Vreme'); assert.equal(tr`Alarm za ${'7:00'}?`, 'Alarm za 7:00?'); assert.equal(tr('nepoznato'), 'nepoznato');
  setLang('sr-Cyrl'); assert.equal(tr('Izaberi AI u Etcode-u, pa ti ovde sažme dan.'), 'Изабери AI у Etcode-у, па ти овде сажме дан.'); assert.equal(tr`Obriši: ${'Ana'}`, 'Обриши: Ana'); assert.equal(plural(3, 'dan', 'dana', 'dana'), '3 дана'); assert.equal(cyrillic('Ljubičasta, njuška, Džep, tema widgeta'), 'Љубичаста, њушка, Џеп, тема виџета');
  setLang('en'); assert.deepEqual([tr('Vreme'), tr('Vreme#sat'), plural(1, 'dan', 'dana', 'dana'), plural(2, 'dan', 'dana', 'dana'), longDate(now), hourLabel(now.getTime())], ['Weather', 'Time', '1 day', '2 days', 'Monday, 28 December', '10:00']);
  setLang('de'); assert.equal(longDate(now), 'Montag, 28. Dezember'); setLang('hu'); assert.equal(longDate(now), 'December 28. hétfő');
});
test('rečenica o vremenu', () => {
  const at = (h: number) => atTime(K, `${h}:00`), day = { key: K, min: 0, max: 9, code: 61, rain: 80, sunrise: at(7), sunset: at(16), hours: Array.from({ length: 24 }, (_, h) => ({ t: at(h), temp: 3, feels: 3, rain: h >= 14 && h < 17 ? 80 : 0, code: 61 })) };
  const said: string[] = []; each(() => said.push(weatherLine(day, at(8)), weatherLine({ ...day, hours: [], code: 2 }, 0, true)));
  assert.deepEqual(said, ['Rain from 14:00 to 17:00, high of 9°.', 'Tomorrow: cloudy, high of 9°.', 'Regen von 14 bis 17 Uhr, höchstens 9°.', 'Morgen: bewölkt, höchstens 9°.', 'Eső 14 és 17 óra között, legfeljebb 9°.', 'Holnap: felhős, legfeljebb 9°.']);
});
test('zapisi na drugim jezicima', () => {
  const p = (l: Lang, s: string) => { setLang(l); const t = parseTask(s, now, K); return t && [t.title, t.date, t.time, t.every]; };
  for (const [l, s] of [['en', 'training tomorrow at 18:30'], ['en', 'tomorrow 6:30 pm training'], ['de', 'morgen um 18:30 Uhr Training'], ['de', 'Training morgen um 18 Uhr 30'], ['hu', 'holnap 18:30-kor training']] as [Lang, string][]) assert.deepEqual(p(l, s), ['Training', TOM, '18:30', undefined], s);
  for (const [l, s] of [['en', 'dentist on Friday at 9'], ['de', 'am Freitag um 9 Uhr dentist'], ['hu', 'pénteken 9-kor dentist']] as [Lang, string][]) assert.deepEqual(p(l, s), ['Dentist', '2027-01-01', '09:00', undefined], s);
  for (const [l, s] of [['en', 'yoga every Monday and Wednesday at 19:00'], ['de', 'jeden Montag und Mittwoch um 19 Uhr Yoga'], ['hu', 'minden hétfőn és szerdán 19 órakor yoga']] as [Lang, string][]) assert.deepEqual(p(l, s), ['Yoga', K, '19:00', [1, 3]], s);
  for (const [l, s] of [['en', 'vitamins every day'], ['de', 'jeden Tag Vitamins'], ['hu', 'minden nap vitamins']] as [Lang, string][]) assert.deepEqual(p(l, s)?.[3]?.length, 7, s);
  assert.deepEqual(p('en', 'taxes on March 12th'), ['Taxes', '2027-03-12', undefined, undefined]); assert.deepEqual(p('de', '12. März Steuer'), ['Steuer', '2027-03-12', undefined, undefined]); assert.deepEqual(p('hu', 'március 12-én adó'), ['Adó', '2027-03-12', undefined, undefined]);
  assert.deepEqual(p('de', 'um halb 8 laufen'), ['Laufen', K, '07:30', undefined]); assert.equal(p('en', 'read the weather news')?.[0], 'Read the weather news');
});
test('datumi i spisak', () => {
  setLang('en'); assert.deepEqual(parseSpecial("Ana's birthday March 12, 1998", now), { title: "Ana's birthday", md: '03-12', yearly: true, year: 1998 }); assert.deepEqual(parseSpecial('countdown to July 15 seaside', now), { title: 'Seaside', md: '07-15', yearly: false, year: 2027 }); assert.deepEqual(splitItems('milk, bread and eggs'), ['Milk', 'Bread', 'Eggs']);
  setLang('de'); assert.equal(parseSpecial('Countdown bis 15. Juli Meer', now)?.title, 'Meer'); setLang('hu'); assert.equal(parseSpecial('visszaszámlálás július 15. tenger', now)?.title, 'Tenger');
});
test('komande na drugim jezicima', () => {
  const ids = (l: Lang, list: string[]) => { setLang(l); return list.map(s => { const a = understand(s, now, K) as any; return !a ? null : a.id + (a.tomorrow ? '+' : '') + (a.name ?? ''); }); };
  const want = ['alarm', 'vreme+', 'zapisi', 'obaveze', 'kupi', 'spisak', 'datum', 'datumi', 'vesti', 'kalkulator', 'sat', 'otvoriYouTube'];
  assert.deepEqual(ids('en', ['Wake me up tomorrow at 7', 'What is the weather tomorrow?', 'Add training tomorrow at 18:00', 'What do I have today', 'Add milk and bread to the list', 'What do I need to buy', 'Add Ana birthday March 12', 'Birthdays', 'News', 'Open the calculator', 'What time is it', 'Open YouTube']), want);
  assert.deepEqual(ids('de', ['Weck mich morgen um 7', 'Wie wird das Wetter morgen?', 'Notiere morgen um 18 Uhr Training', 'Was habe ich heute', 'Setze Milch und Brot auf die Liste', 'Einkaufsliste', 'Notiere Geburtstag Ana 12. März', 'Geburtstage', 'Nachrichten', 'Öffne den Rechner', 'Wie spät ist es', 'Öffne YouTube']), want);
  assert.deepEqual(ids('hu', ['Ébressz holnap 7 órakor', 'Milyen idő lesz holnap?', 'Írd fel holnap 18 órakor edzés', 'Mi a programom ma', 'Tedd a tejet és a kenyeret a listára', 'Bevásárlólista', 'Írd fel Anna születésnap március 12', 'Születésnapok', 'Hírek', 'Számológép', 'Hány óra van', 'Nyisd meg a YouTube-ot']), want);
  const ring = (l: Lang, s: string) => { setLang(l); const a = understand(s, now, K) as any; const d = new Date(a.at); return `${dayKey(d)} ${d.getHours()}:${d.getMinutes()}`; };
  assert.deepEqual([ring('en', 'Wake me up tomorrow at 7'), ring('en', 'alarm in 20 minutes'), ring('en', 'alarm at 7:15 pm'), ring('de', 'Wecker um halb 8'), ring('de', 'Wecker in 2 Stunden'), ring('hu', 'ébressz fél 8-kor'), ring('hu', 'ébresztő 20 perc múlva')],
    [`${TOM} 7:0`, `${K} 10:20`, `${K} 19:15`, `${TOM} 7:30`, `${K} 12:0`, `${TOM} 7:30`, `${K} 10:20`]);
  setLang('en'); const t = understand('Remind me to call mom on Friday at 5 pm', now, K) as any; assert.deepEqual([t.task.title, t.task.date, t.task.time], ['Call mom', '2027-01-01', '17:00']); assert.deepEqual((understand('add milk and bread to the shopping list', now, K) as any).items, ['Milk', 'Bread']);
});
