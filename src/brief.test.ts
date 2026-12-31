import { test } from 'node:test';
import assert from 'node:assert/strict';
import { advice, agenda, agendaLine, atTime, type Day, feed, iconKey, notPast, parseTask, photoKey, sameDay, slotFor, targetDate, umbrella, type Weather, weatherLine } from './brief.ts';
import { plural } from './i18n.ts';
import { weatherWidget } from './widgetWeather.ts';
const now = new Date(2026, 11, 28, 17, 24), K = '2026-12-28';
const day = (code: (h: number) => number, temp = 5): Day => ({ key: K, min: 0, max: 7.6, code: 3, rain: 0, sunrise: 0, sunset: 0,
  hours: Array.from({ length: 24 }, (_, h) => ({ t: atTime(K, `${h}:00`), temp, feels: temp, rain: code(h) > 50 ? 80 : 0, code: code(h) })) });
test('unos obaveze', () => {
  const p = (s: string) => parseTask(s, now, K);
  assert.deepEqual(p('sutra u 18h trening'), { title: 'Trening', date: '2026-12-29', time: '18:00', done: false });
  assert.deepEqual(p('Zubar 9:30'), { title: 'Zubar', date: '2026-12-29', time: '09:30', done: false });
  assert.deepEqual(p('prekosutra u 7:05, voz'), { title: 'Voz', date: '2026-12-30', time: '07:05', done: false });
  assert.equal(p('kupi 2 hleba')!.time, undefined); assert.equal(p('kupi 2 hleba')!.title, 'Kupi 2 hleba');
  assert.equal(p('  '), null); assert.equal(p('sutra'), null);
});
test('korak plana nije u prošlosti', () => {
  assert.deepEqual([notPast(K, '17:00', now), notPast(K, '18:00', now), notPast(K, undefined, now), notPast('2026-12-20', '9:00', now), notPast('2026-12-20', '20:00', now), notPast('2027-01-03', '9:00', now)], ['2026-12-29', K, K, '2026-12-29', K, '2027-01-03']);
});
test('vreme kako ga ljudi pišu', () => {
  const p = (s: string, at = now) => { const t = parseTask(s, at, K); return t && `${t.title} | ${t.date.slice(5)} ${t.time ?? ''}`.trim(); };
  const same: [string, string][] = [
    ['zubar u petak u 10', 'Zubar | 01-01 10:00'], ['trening u 18', 'Trening | 12-28 18:00'], ['trening u 18.30', 'Trening | 12-28 18:30'], ['trening u 18 i 30', 'Trening | 12-28 18:30'], ['trening u 18 sati', 'Trening | 12-28 18:00'],
    ['sastanak sutra u 5 popodne', 'Sastanak | 12-29 17:00'], ['večera u 8 uveče', 'Večera | 12-28 20:00'], ['pozovi mamu večeras u 9', 'Pozovi mamu | 12-28 21:00'], ['sutra u pola osam škola', 'Škola | 12-29 07:30'], ['ručak sutra u podne', 'Ručak | 12-29 12:00'],
    ['javi se za 20 minuta', 'Javi se | 12-28 17:44'], ['javi se za sat vremena', 'Javi se | 12-28 18:24'], ['frizer za 2 dana', 'Frizer | 12-30'], ['trening od 18 do 19', 'Trening do 19h | 12-28 18:00'], ['sledeći petak zubar', 'Zubar | 01-01'], ['petak zubar', 'Zubar | 01-01'], ['zubar 10h petak', 'Zubar | 01-01 10:00'], ['sastanak u 9 sa Anom', 'Sastanak sa Anom | 12-28 21:00'],
    ['idi u 4 prodavnice', 'Idi u 4 prodavnice | 12-28'], ['karte u 2 reda', 'Karte u 2 reda | 12-28'], ['u 3 smene', 'U 3 smene | 12-28'], ['vežbaj 30 minuta', 'Vežbaj 30 minuta | 12-28'], ['odmor za nedelju dana', 'Odmor | 01-04'], ['gledaj utakmicu', 'Gledaj utakmicu | 12-28']];
  for (const [s, want] of same) assert.equal(p(s), want, s);
  const late = new Date(2026, 11, 28, 20, 57); assert.equal(p('trening u 7', late), 'Trening | 12-29 07:00'); assert.equal(p('trening danas u 7:05', late), 'Trening | 12-28 07:05'); // rečeno je danas
});
test('rečenice o vremenu', () => {
  const r = day(h => (h >= 14 && h < 19 ? 61 : 2));
  assert.equal(weatherLine(r, atTime(K, '7:00')), 'Kiša od 14h do 19h, najviše 8°.');
  assert.equal(weatherLine(r, atTime(K, '15:30')), 'Kiša do 19h, najviše 8°.');
  assert.equal(weatherLine(r, atTime(K, '20:00')), 'Oblačno, najviše 8°.');
  assert.equal(weatherLine(day(h => (h >= 22 ? 73 : 1)), 0, true), 'Sutra sneg od 22h, najviše 8°.');
  assert.match(advice(r, 0), /kišobran.*jakna/); assert.equal(advice(day(() => 0, 20), 0), '');
});
test('raspored', () => {
  const ev = [{ id: '1', title: 'Sastanak', start: atTime(K, '18:00'), end: atTime(K, '19:00'), allDay: false }];
  const ts = [{ id: 'a', title: 'Staro', date: '2026-12-27', done: false }, { id: 'b', title: 'Sutra', date: '2026-12-29', done: false }];
  const rows = agenda(ev, ts, K, true);
  assert.deepEqual(rows.map(r => r.title), ['Sastanak', 'Staro']);
  assert.equal(agendaLine(rows, 'dan', now.getTime()), 'Sledeće: Sastanak u 18:00.');
  assert.equal(agendaLine([rows[1]], 'dan', now.getTime()), 'Na spisku je 1 stavka.');
  assert.equal(agendaLine([], 'vece', 0), 'Dan ti je slobodan.');
});
test('delovi dana i množina', () => {
  assert.equal(slotFor(now), 'vece'); assert.equal(targetDate('vece', now).getDate(), 29);
  assert.equal(targetDate('vece', new Date(2026, 11, 29, 1)).getDate(), 29);
  assert.deepEqual([1, 2, 5, 11, 12, 21, 22].map(n => plural(n, 'a', 'b', 'c')), ['1 a', '2 b', '5 c', '11 c', '12 c', '21 a', '22 b']);
});
const all = { alarm: true, sledece: true, vreme: true, rezime: true, obaveze: true, nedelja: true, vesti: true };
const wx = (hiToday: number, hiNext: number): Weather => ({ fetched: 0, days: [{ ...day(h => (h >= 20 ? 61 : 2)), max: hiToday }, { ...day(() => 2), key: '2026-12-29', max: hiNext }] });
test('večernji pregled: sledeće, kiša večeras, rezime, sutra', () => {
  const ev = [{ id: '1', title: 'Trening', start: atTime(K, '18:00'), end: atTime(K, '19:00'), allDay: false }, { id: '2', title: 'Voz', start: atTime('2026-12-31', '08:00'), end: atTime('2026-12-31', '09:00'), allDay: false }];
  const ts = [{ id: 'a', title: 'Hleb', date: K, done: false }, { id: 'b', title: 'Račun', date: K, done: true }];
  const f = feed('vece', now, wx(8, 2), ev, ts, all);
  assert.deepEqual(f.map(c => c.id), ['sledece', 'padavine', 'rezime', 'obaveze', 'promena', 'nedelja', 'vesti']);
  const by = (id: string) => f.find(c => c.id === id) as any;
  assert.equal(by('sledece').text, 'Za 36 min, u 18:00');
  assert.equal(by('padavine').text, 'Počinje oko 20:00.');
  assert.equal(by('rezime').text, 'Završeno: 1 obaveza. Ostalo: Hleb.');
  assert.equal(by('promena').title, 'Sutra je hladnije za 6°');
  assert.equal(by('nedelja').rows[0].day, 'Čet');
});
test('kartica bez sadržaja ili isključena se ne prikazuje', () => {
  const noon = new Date(2026, 11, 28, 12);
  assert.deepEqual(feed('dan', noon, wx(8, 7), [], [], all).map(c => c.id), ['obaveze', 'vesti']);
  assert.deepEqual(feed('dan', noon, null, [], [], { ...all, vesti: false }).map(c => c.id), ['obaveze']);
  assert.equal(feed('vece', new Date(2026, 11, 29, 1), wx(8, 7), [], [], all).some(c => c.id === 'rezime'), false);
});
test('slike, ikone i kišobran', () => {
  const d = { ...day(h => (h >= 14 ? 61 : 0)), sunrise: atTime(K, '7:14'), sunset: atTime(K, '16:04') };
  assert.equal(photoKey(0, d, atTime(K, '12:00')), 'vedro_dan'); assert.equal(photoKey(0, d, atTime(K, '16:30')), 'vedro_zora');
  assert.equal(photoKey(0, d, atTime(K, '22:00')), 'vedro_noc'); assert.equal(photoKey(73, d, atTime(K, '22:00')), 'sneg_noc');
  assert.equal(iconKey(0, true), 'mesec'); assert.equal(iconKey(95), 'grom');
  assert.deepEqual(umbrella(d, atTime(K, '9:00')), { title: 'Ponesi kišobran', time: '13:00' });
  assert.equal(umbrella(d, atTime(K, '13:30')), null); assert.equal(umbrella(d, atTime(K, '15:00')), null);
});
test('podaci za widgete sa vremenom', () => {
  const p = weatherWidget({ fetched: 0, days: [day(() => 2), { ...day(() => 2), key: '2026-12-29', hours: day(() => 0).hours.map(h => ({ ...h, t: h.t + 864e5 })) }] }, 'Beograd', now);
  assert.equal(p.hours[0].h, '17h'); assert.equal(p.hours.length, 31); assert.equal(p.days[0].n, 'Pon');
  assert.equal(p.hours[0].hi, 8); assert.deepEqual(weatherWidget(null, 'Beograd', now), { place: 'Beograd', hours: [], days: [], look: undefined });
});
test('prognoza je sveža do ponoći na telefonu, a ne određen broj sati', () => {
  const t = (d: number, h: number, m = 0) => new Date(2026, 11, d, h, m).getTime();
  assert.equal(sameDay(t(30, 0, 1), t(30, 23, 59)), true); assert.equal(sameDay(t(30, 23, 59), t(31, 0, 0)), false);
  assert.equal(sameDay(t(31, 8), t(30, 8)), false); assert.equal(sameDay(0, t(30, 8)), false);
});
