import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { CalEvent, Hour, Task, Weather } from './brief.ts';
import { setLang } from './i18n.ts';
import { type Why, wanted, why, plans, findTrip, heardFrom, imageIdea, music, pack, parseVideos, quiet, readChannel, silence, span, usageText, warnings } from './sadrzaj.ts';

const now = new Date(2026, 11, 29, 9, 0), HOUR = 3600e3;
const hour = (i: number, o: Partial<Hour> = {}): Hour => ({ t: now.getTime() + i * HOUR, temp: 5, feels: 3, rain: 0, code: 3, wind: 10, gust: 20, mm: 0, snow: 0, ...o });
const wx = (hours: Hour[]): Weather => ({ fetched: 0, days: [{ key: '2026-12-29', min: 0, max: 5, code: 3, rain: 0, sunrise: 0, sunset: 0, hours }] });
test('opasno vreme se javlja samo kad ga zaista ima', () => {
  setLang('sr');
  assert.deepEqual(warnings(wx(Array.from({ length: 24 }, (_, i) => hour(i))), now), []);
  assert.deepEqual(warnings(null, now), []);
  const [v] = warnings(wx([hour(1), hour(5, { gust: 92 }), hour(6, { gust: 80 })]), now);
  assert.equal(v.title, 'Olujni vetar'); assert.equal(v.text, 'Danas od 14:00. Udari do 92 km/h. Skloni stvari sa terase.');
  assert.deepEqual(warnings(wx([hour(2, { code: 95, rain: 80 }), hour(3, { feels: -20 })]), now).map(x => x.id), ['grom', 'mraz']);
  assert.equal(warnings(wx([hour(2, { code: 95, rain: 10 })]), now).length, 0);
  assert.equal(warnings(wx([hour(50, { gust: 120 })]), now).length, 0); // predaleko
  assert.match(warnings(wx(Array.from({ length: 10 }, (_, i) => hour(i, { snow: 1.5 }))), now)[0].text, /^Sada\. Oko 15 cm/);
});
const task = (title: string, date: string, o: Partial<Task> = {}): Task => ({ id: title, title, date, done: false, ...o });
test('putovanje se nalazi u kalendaru i obavezama', () => {
  const ev = (title: string, place?: string): CalEvent => ({ id: title, title, start: now.getTime() + 48 * HOUR, end: now.getTime() + 50 * HOUR, allDay: false, place });
  assert.equal(findTrip([ev('Let za Beč')], [], now)?.to, 'Beč');
  assert.equal(findTrip([ev('Flight to New York JU500')], [], now)?.to, 'New York');
  assert.equal(findTrip([ev('Hotel Moskva', 'Beograd, Terazije 20')], [], now)?.to, 'Beograd');
  assert.equal(findTrip([], [task('Voz za Novi Sad', '2026-12-31')], now)?.to, 'Novi Sad');
  assert.equal(findTrip([], [task('Voz za Novi Sad', '2026-12-31', { done: true }), task('Trening', '2026-12-30'), task('Let za Beč', '2027-03-01'), task('Kupi autobusku kartu za Anu', '2026-12-30')], now), null);
});
test('šta poneti zavisi od prognoze', () => {
  setLang('sr'); const d = wx([]).days[0];
  assert.ok(pack({ ...d, rain: 80, min: 8 }).includes('kišobran')); assert.ok(pack({ ...d, min: -4, code: 73, rain: 90 }).includes('obuću za sneg')); assert.ok(!pack({ ...d, code: 73, rain: 90 }).includes('kišobran'));
});
test('ljudi: ko se dugo nije javio', () => {
  setLang('sr'); const ago = (n: number) => now.getTime() - n * 24 * HOUR, l = [{ id: '1', name: 'Marko', every: 14, last: ago(20) }, { id: '2', name: 'Ana', every: 7, last: ago(2) }];
  assert.deepEqual(quiet(l, now).map(p => p.name), ['Marko']); assert.equal(silence(l[0], now), 'Niste se čuli 20 dana'); assert.equal(silence({ ...l[0], last: ago(1) }, now), 'Čuli ste se juče');
  assert.deepEqual(quiet(heardFrom(l, { marko: now.getTime() }), now), []); assert.equal(heardFrom(l, { marko: ago(40) })[0].last, ago(20));
});
test('YouTube: kanal i spisak snimaka', () => {
  const id = 'UC' + 'a'.repeat(22);
  assert.equal(readChannel(`https://www.youtube.com/channel/${id}?x=1`)?.id, id); assert.equal(readChannel('youtube.com/@mkbhd')?.page, 'https://www.youtube.com/@mkbhd'); assert.equal(readChannel('@mkbhd/../x')?.page, 'https://www.youtube.com/@mkbhd');
  assert.equal(readChannel('https://evil.example/@x/a'), null); assert.deepEqual(readChannel('Marques'), { name: 'Marques' });
  const v = parseVideos('<feed><title>Kanal &amp; co</title><entry><yt:videoId>abcdefghijk</yt:videoId><title>Prvi &quot;snimak&quot;</title><published>2026-12-28T10:00:00+00:00</published></entry><entry><yt:videoId>../../zlo</yt:videoId><title>x</title></entry></feed>');
  assert.equal(v.name, 'Kanal & co'); assert.deepEqual(v.list.map(x => [x.id, x.title]), [['abcdefghijk', 'Prvi "snimak"']]);
});
test('vreme uz ekran, muzika i ideja', () => {
  setLang('sr'); assert.equal(span(95 * 60e3), '1 h 35 min'); assert.equal(usageText({ total: 100 * 60e3, before: 40 * 60e3, top: [] }), '1 h 0 min više nego juče u ovo doba.'); assert.match(usageText({ total: 1, before: 0, top: [] }), /Otprilike/);
  assert.equal(music('vece', 61, 10).at(-1)?.q, 'rainy day'); const a = imageIdea(now, 'Beograd', 'sneg'); assert.notEqual(a.title, imageIdea(new Date(2026, 11, 30), 'Beograd', 'sneg').title); assert.ok(a.prompt.length > 30);
});
const facts: Why = { slot: 'jutro', calendar: true, today: 1, week: 1, dates: 1, bills: 1, due: 1, habits: 1, weather: true, warned: true, trip: true, places: true, people: 1, silent: 1, channels: 1, health: true, bare: 2, report: true, limit: true, noted: false };
test('uz uključenu karticu piše zašto je nema, a ćuti kad je na ekranu', () => {
  setLang('sr');
  for (const k of ['sledece', 'obaveze', 'nedelja', 'datum', 'racuni', 'navike', 'zdravlje', 'vreme', 'upozorenje', 'put', 'saobracaj', 'ljudi', 'video', 'muzika', 'slozi', 'izvestaj']) assert.equal(why(k, facts), '', k);
  assert.match(why('obaveze', { ...facts, today: 0, calendar: false }), /Kalendar nije povezan/); assert.match(why('obaveze', { ...facts, today: 0 }), /nema ničega/);
  assert.match(why('alarm', facts), /uveče/); assert.equal(why('alarm', { ...facts, slot: 'vece' }), ''); assert.match(why('nedelja', { ...facts, slot: 'dan' }), /ujutru/);
  assert.match(why('racuni', { ...facts, due: 0 }), /7 dana/); assert.match(why('racuni', { ...facts, bills: 0, due: 0 }), /upisanih/); assert.match(why('upozorenje', { ...facts, weather: false }), /Prognoza/);
  assert.deepEqual(plans([], [task('A', '2026-12-29'), task('B', '2027-01-02'), task('C', '2027-02-02')], now), { today: 1, week: 1 });
});
test('vesti se sklanjaju po reči, bez obzira na kvačice', () => {
  const l = [{ title: 'Đoković u finalu' }, { title: 'Novi zakon o POREZU' }, { title: 'Снег на планинама' }], left = (w: string[]) => wanted(l, w).length;
  assert.equal(wanted(l, []), l); assert.equal(left(['djokovic']), 2); assert.equal(left(['PLANINA']), 2); assert.equal(left(['снег']), 2); assert.equal(left(['  ']), 3); assert.equal(left(['(.*']), 3);
});
