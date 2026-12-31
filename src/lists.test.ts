import assert from 'node:assert/strict';
import { test } from 'node:test';
import { understand } from './assistant.ts';
import { makeBackup, readBackup, restoreBackup, summary } from './backup.ts';
import { agenda, agendaLine, feed, hhmm, parseTask } from './brief.ts';
import { apart, cityTime, makeMain, MOVED } from './city.ts';
import { dateEvents, dateOf, detail, findDate, inDays, parseSpecial, tidyDates, type Special, upcoming } from './dates.ts';
import { addItems, shopCommand, splitItems } from './shop.ts';

const now = new Date(2026, 11, 28, 17, 24), K = '2026-12-28';
const d = (s: string) => parseSpecial(s, now);
test('datumi: unos', () => {
  assert.deepEqual(d('rođendan Ane 12. marta 1998'), { title: 'Rođendan Ane', md: '03-12', year: 1998, yearly: true });
  assert.deepEqual(d('Rođendan Marka je 5.1.'), { title: 'Rođendan Marka', md: '01-05', year: undefined, yearly: true });
  assert.deepEqual(d('odbrojavaj do 15. jula more'), { title: 'More', md: '07-15', year: 2027, yearly: false });
  assert.deepEqual(d('odbrojavaj dane do 30.12. put'), { title: 'Put', md: '12-30', year: 2026, yearly: false });
  assert.equal(d('koncert 3. septembra')!.md, '09-03'); assert.equal(d('godišnjica 30 decembar')!.md, '12-30');
  assert.equal(d('rođendan Ane'), null); assert.equal(d('12. marta'), null); assert.equal(findDate(' 31. aprila '), null); assert.equal(findDate(' 5.13. '), null);
});
test('celodnevni događaj nije stavka na spisku', () => {
  const ev = dateEvents([{ id: '1', title: 'Rođendan Ane', md: '12-28', year: 1998, yearly: true }], now), task = { id: 'a', title: 'Hleb', date: K, done: false };
  assert.equal(ev[0].place, 'Puni 28 godina'); assert.equal(agendaLine(agenda(ev, [], K, true), 'dan', now.getTime()), 'Rođendan Ane.');
  assert.equal(agendaLine(agenda(ev, [task], K, true), 'dan', now.getTime()), 'Rođendan Ane. Na spisku je 1 stavka.');
});
test('datumi: računanje', () => {
  const l: Special[] = [{ id: '1', title: 'Rođendan Ane', md: '03-12', year: 1998, yearly: true }, { id: '2', title: 'Put', md: '12-30', year: 2026, yearly: false }, { id: '3', title: 'Staro', md: '12-01', year: 2026, yearly: false }, { id: '4', title: 'Rođendan Pere', md: '12-28', yearly: true }];
  assert.deepEqual(upcoming(l, now).map(x => [x.s.id, x.key, x.days]), [['4', K, 0], ['2', '2026-12-30', 2], ['1', '2027-03-12', 74]]);
  assert.equal(detail(l[0], now), 'puni 29 godina'); assert.equal(detail(l[3], now), ''); assert.deepEqual([0, 1, 2, 21].map(inDays), ['danas', 'sutra', 'za 2 dana', 'za 21 dan']);
  assert.equal(dateOf({ id: '', title: '', md: '02-29', yearly: true }, now), '2027-02-28');
  assert.deepEqual(dateEvents(l, now).map(e => e.title), ['Rođendan Pere', 'Put']); assert.equal(agenda(dateEvents(l, now), [], K, true).length, 1); assert.equal(agenda(dateEvents(l, now), [], '2026-12-29', false).length, 0);
  assert.equal(tidyDates(l, now).length, 3); const ok = l.slice(0, 2); assert.equal(tidyDates(ok, now), ok);
  const on = { datum: true } as any, ids = (slot: 'dan' | 'vece', o = on) => (feed(slot, now, null, [], [], o, undefined, l)[0] as any)?.rows.map((r: any) => r.id);
  assert.deepEqual(ids('dan'), ['2']); assert.equal(ids('vece', { datum: true, nedelja: true }), undefined);
});
test('obaveza sa datumom', () => {
  const p = parseTask('zubar 12. marta u 10h', now, K)!; assert.deepEqual([p.title, p.date, p.time], ['Zubar', '2027-03-12', '10:00']);
  const q = parseTask('plati porez do 15.1. ', now, K)!; assert.deepEqual([q.title, q.date], ['Plati porez', '2027-01-15']);
  assert.equal(parseTask('Kupi 2 hleba', now, K)!.date, K); assert.equal(parseTask('trening 18:30', now, K)!.time, '18:30');
});
test('kupovina', () => {
  assert.deepEqual(splitItems('mleko, hleb i jaja'), ['Mleko', 'Hleb', 'Jaja']); assert.deepEqual(splitItems(' , '), []);
  const a = addItems([], ['Mleko', 'Hleb'], 1), b = addItems(a.map(x => ({ ...x, done: true })), ['mleko', 'Jaja'], 2);
  assert.deepEqual(b.map(x => [x.title, x.done]), [['Mleko', false], ['Hleb', true], ['Jaja', false]]); assert.equal(new Set(b.map(x => x.id)).size, 3);
  assert.deepEqual(shopCommand('dodaj mleko i hleb na spisak'), ['Mleko', 'Hleb']); assert.deepEqual(shopCommand('stavi na listu za kupovinu so.'), ['So']); assert.equal(shopCommand('dodaj sutra u 18h odlazak u kupovinu'), null);
});
test('glasovne komande za spisak i datume', () => {
  const u = (s: string) => understand(s, now, K) as any;
  assert.deepEqual(u('Dodaj jaja na spisak'), { id: 'kupi', items: ['Jaja'] }); assert.equal(u('šta je na spisku').id, 'spisak'); assert.equal(u('šta treba da kupim').id, 'spisak');
  assert.equal(u('dodaj rođendan Ane 12. marta').date.md, '03-12'); assert.equal(u('dodaj rođendan Ane').date, null); assert.equal(u('kad je sledeći rođendan').id, 'datumi'); assert.equal(u('odbrojavaj do 15. jula more').date.title, 'More');
  assert.equal(u('dodaj sutra u 18h trening').id, 'zapisi'); assert.equal(u('dodaj zubar 12. marta u 10h').task.date, '2027-03-12');
});
test('mesno vreme grada', () => {
  const t = Date.UTC(2026, 11, 28, 12), w = { fetched: 0, offset: 32400, days: [{ key: K, min: 0, max: 1, code: 0, rain: 0, sunrise: t, sunset: t, hours: [{ t, temp: 1, feels: 1, rain: 0, code: 0 }] }] };
  const c = cityTime(w, new Date(t), 3600); assert.equal(c.differs, true); assert.equal(c.now.getTime() - t, 8 * 3600e3); assert.equal(c.w.days[0].hours[0].t - t, 8 * 3600e3); assert.match(hhmm(c.now.getTime()), /^\d\d:\d\d$/);
  assert.equal(cityTime(w, new Date(t), 32400).w, w);
  const A = { name: 'A', lat: 1, lon: 1 }, B = { name: 'B', lat: 2, lon: 2 }, M = makeMain(B, A, [B]); assert.deepEqual(M, { place: B, places: [A] });
  const at = (lat: number, lon: number) => ({ name: '', lat, lon }), bg = at(44.804, 20.465); assert.ok(apart(bg, at(44.846, 20.401)) < MOVED); assert.equal(Math.round(apart(bg, at(45.252, 19.837)) / 10), 7); assert.ok(apart(at(0, 179.99), at(0, -179.99)) < 3);
});
test('rezervna kopija', async () => {
  const mem = (o: Record<string, string>) => ({ o, reads: 0, async read(keys: string[]) { this.reads++; return keys.map(k => o[k] ?? null); }, write: async (rows: [string, string][]) => { for (const [k, v] of rows) o[k] = v; } });
  const app = mem({ tasks: '[{"id":"1","title":"Hleb"}]', settings: '{"name":"Ana"}', weather: '{"x":1}' }), et = mem({ chats: '[{"id":"a","updatedAt":5,"title":"Čao"}]', 'chat:a': '{"id":"a","m":"staro"}', settings: '{"provider":"phone"}' });
  const text = await makeBackup(app, et, 7), b = readBackup(text)!; assert.deepEqual(summary(b), { tasks: 1, chats: 1 }); assert.ok(!text.includes('"x"'));
  const many = mem({ chats: JSON.stringify(Array.from({ length: 50 }, (_, i) => ({ id: `${i}`, updatedAt: i }))), ...Object.fromEntries(Array.from({ length: 50 }, (_, i) => [`chat:${i}`, `{"m":${i}}`])) });
  assert.equal(readBackup(await makeBackup(mem({}), many, 7))!.etcode.chats.length, 50); assert.equal(many.reads, 2); // broj čitanja ne raste sa brojem razgovora
  const app2 = mem({ tasks: '[]' }), et2 = mem({ chats: '[{"id":"z","updatedAt":9},{"id":"a","updatedAt":8}]', 'chat:z': '{}', 'chat:a': '{"m":"novije"}' });
  await restoreBackup(b, app2, et2); assert.equal(JSON.parse(app2.o.tasks)[0].title, 'Hleb'); assert.equal(et2.o['chat:a'], '{"m":"novije"}'); assert.deepEqual(JSON.parse(et2.o.chats).map((c: any) => c.id), ['z', 'a']);
  const et3 = mem({}); await restoreBackup(b, mem({}), et3); assert.equal(JSON.parse(et3.o['chat:a']).m, 'staro');
  for (const bad of ['', '{}', '[]', 'x', '{"app":"pregled","v":1,"at":1,"data":{"tasks":{}}}', '{"app":"pregled","v":2,"at":1,"data":{}}', '{"app":"pregled","v":1,"at":1,"data":{"tasks":[null]}}']) assert.equal(readBackup(bad), null);
});
