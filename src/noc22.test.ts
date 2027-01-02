import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findDate } from './dates.ts';
import { toSerbian } from './govor.ts';
import { plural, setLang, tr, words } from './i18n.ts';
import { ahead, book, bridges, cost, easter, holidays, isFree, keyFor, LANDS, type Leave, leaveEvents, left, NO_LEAVE, nextAway, ownDay, used, whole } from './odmor.ts';
import { glance } from './pogled.ts';
import { moreAnswer } from './recenice.ts';

const now = new Date(2027, 0, 4, 11, 20), rs: Leave = { ...NO_LEAVE, land: 'RS' }, keys = (l: Leave['land'], y: number) => holidays(l, y).map(h => h.date.slice(5));
test('Uskrs po oba računa', () => { for (const [y, east, west] of [[2024, '05-05', '03-31'], [2025, '04-20', '04-20'], [2026, '04-12', '04-05'], [2027, '05-02', '03-28'], [2038, '04-25', '04-25']] as const) { assert.equal(easter(y, true).slice(5), east); assert.equal(easter(y, false).slice(5), west); } });
test('praznici u Srbiji, i prenos sa nedelje', () => {
  assert.deepEqual(keys('RS', 2027), ['01-01', '01-02', '01-07', '02-15', '02-16', '04-30', '05-01', '05-02', '05-03', '05-04', '11-11']); // 2. maj je i Uskrs, pa se prenosi tek na utorak
  assert.ok(keys('RS', 2028).includes('01-03')); assert.ok(keys('RS', 2029).includes('11-12')); assert.ok(!keys('RS', 2035).includes('01-08')); // Božić se ne prenosi
  assert.deepEqual(keys('DE', 2027), ['01-01', '03-26', '03-29', '05-01', '05-06', '05-17', '10-03', '12-25', '12-26']); assert.deepEqual(holidays('', 2027), []);
  for (const [l, n] of LANDS) { assert.ok(words().has(n), n); for (const h of holidays(l, 2027)) assert.ok(words().has(h.name), h.name); }
});
test('koliko košta i koliko je ostalo', () => {
  assert.equal(cost(rs, '2027-02-12', '2027-02-17'), 2); assert.equal(cost({ ...rs, sat: true }, '2027-02-12', '2027-02-17'), 3); assert.equal(isFree(rs, '2027-01-07'), true);
  const v = book(rs, { id: 'a', from: '2027-07-05', to: '2027-07-16' }); assert.deepEqual([used(v, 2027), left(v, 2027), used(v, 2028)], [10, 10, 0]); assert.deepEqual(whole(v, '2027-07-05', '2027-07-16'), { from: '2027-07-03', to: '2027-07-18', n: 16 });
  const two = book(v, { id: 'b', from: '2027-07-15', to: '2027-07-20' }); assert.deepEqual(two.list, [{ id: 'b', from: '2027-07-05', to: '2027-07-20' }]); assert.equal(used(two, 2027), 12); assert.equal(nextAway(two, now)?.from, '2027-07-05');
  const over = book(rs, { id: 'c', from: '2027-12-30', to: '2028-01-05' }); assert.deepEqual([used(over, 2027), used(over, 2028)], [2, 2]);
});
test('spajanje dana', () => {
  const one = bridges(rs, now); assert.ok(one.some(b => b.from === '2027-02-12' && b.cost === 1 && b.n === 5)); assert.ok(one.some(b => b.from === '2027-04-29' && b.n === 6));
  for (const sizes of [[1], [2, 3], [4, 5]]) { const l = bridges(rs, now, sizes); assert.ok(l.length, `${sizes}`); for (const [i, b] of l.entries()) { assert.ok(sizes.includes(b.cost)); assert.equal(cost(rs, b.from, b.to), b.cost); assert.equal(whole(book(rs, { id: 'x', from: b.from, to: b.to }), b.from, b.to).n, b.n); assert.ok(b.n / b.cost >= 2.25); if (i) assert.ok(l[i - 1].whole.to < b.whole.from); } }
  assert.deepEqual(bridges({ ...rs, days: 0 }, now), []); assert.deepEqual(bridges({ ...NO_LEAVE, land: '' }, now), []); assert.ok(!bridges(book(rs, { id: 'x', from: '2027-02-12', to: '2027-02-12' }), now).some(b => b.from === '2027-02-12'));
});
test('svoj dan, događaji, odgovor i stanje', () => {
  for (const [l, t] of [['sr', 'slava 19. decembra'], ['en', 'company day 19 December'], ['de', 'Betriebsfeier 19. Dezember'], ['hu', 'céges nap december 19.']] as const) { setLang(l); const q = findDate(` ${toSerbian(t)} `); assert.ok(q && q.d === 19 && q.m === 12, t); } setLang('sr');
  assert.equal(keyFor(2, 1, undefined, now), '2028-01-02'); const v = book(ownDay(rs, { date: '2027-01-06', name: 'Firma' }), { id: 'a', from: '2027-01-05', to: '2027-01-08' });
  assert.deepEqual(leaveEvents(v, now).map(e => e.title), ['Godišnji odmor', 'Firma', 'Božić', 'Godišnji odmor']); assert.deepEqual(leaveEvents(NO_LEAVE, now), []); assert.equal(used(v, 2027), 2); assert.deepEqual(ahead(v, now, 2).map(h => h.name), ['Firma', 'Božić']);
  const more = { leave: v, papers: { list: [] }, pets: { list: [] }, work: { list: [] }, loans: { list: [] }, savers: { list: [] }, home: { list: [] }, baby: { list: [] }, urgent: { people: [] }, parties: { list: [] }, boards: { list: [] }, cur: 'RSD' } as never;
  assert.equal(moreAnswer('koliko imam dana godisnjeg odmora', more, now), 'Odmora ostalo: 18 dana. Sledeći odmor je 5. januar.'); assert.match(moreAnswer('koji je sledeci praznik', more, now)!, /^Firma, 6\. januar; Božić, 7\. januar/); assert.equal(moreAnswer('kad mi je odmor na moru, hotel', more, now), null);
  assert.equal(glance('odmor', { leave: v } as never, now), 'Odmor sutra'); assert.equal(glance('odmor', { leave: rs } as never, now), 'Božić, za 3 dana');
});
test('nemački padeži uz brojeve', () => {
  setLang('de'); const d = (n: number) => plural(n, 'dan', 'dana', 'dana'), m = plural(3, 'mesec', 'meseca', 'meseci');
  assert.equal(d(3), '3 Tage'); assert.equal(tr`za ${d(3)}`, 'in 3 Tagen'); assert.equal(tr`za ${d(1)}`, 'in 1 Tag'); assert.equal(tr`Još ${d(3)}`, 'Noch 3 Tage'); assert.equal(tr`Još ${m}`, 'Noch 3 Monate'); assert.equal(tr`Na ${m}`, 'Im Abstand von 3 Monaten'); assert.equal(tr`Kasni ${d(2)}`, '2 Tage überfällig'); assert.equal(tr`pre ${plural(5, 'korak', 'koraka', 'koraka')}`, 'vor 5 Schritten'); assert.equal(tr`za ${plural(1, 'kartica', 'kartice', 'kartica')}`, 'in 1 Karte');
  setLang('sr');
});
