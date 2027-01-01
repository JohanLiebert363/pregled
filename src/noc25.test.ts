import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addRead, change, cost, type Meter, num, readValue, since, uses } from './brojila.ts';
import { plain } from './assistant.ts';
import { NO_BABY } from './beba.ts';
import { type More, moreAnswer } from './recenice.ts';
import { left, type Pay, round, span } from './plata.ts';
import type { Bill } from './racuni.ts';
import type { Spend } from './troskovi.ts';

const now = new Date(2027, 0, 4, 11, 20), sp = (date: string, amount: number, o: Partial<Spend> = {}): Spend => ({ id: '1', title: 'x', amount, cur: 'RSD', date, cat: 'hrana', ...o }), bill = (due: string, amount: number | undefined, o: Partial<Bill> = {}): Bill => ({ id: due, title: 'Struja', amount, cur: 'RSD', due, day: +due.slice(8), every: 'mesec', ...o });
test('od plate do plate, i kad je plata 31.', () => {
  assert.deepEqual(span(10, now), { from: '2026-12-10', next: '2027-01-10' }); assert.deepEqual(span(4, now), { from: '2027-01-04', next: '2027-02-04' }); assert.deepEqual(span(1, now), { from: '2027-01-01', next: '2027-02-01' }); assert.deepEqual(span(31, new Date(2027, 1, 10)), { from: '2027-01-31', next: '2027-02-28' }); assert.deepEqual(span(31, new Date(2027, 1, 28)), { from: '2027-02-28', next: '2027-03-31' });
});
test('koliko danas: računi su odvojeni, a današnje se oduzima od današnjeg dela', () => {
  const p: Pay = { day: 10, sum: 60000, cur: 'RSD', keep: 10000 }, q = left(p, [sp('2026-12-09', 9999), sp('2026-12-20', 20000), sp('2027-01-04', 1000), sp('2027-01-05', 7777), sp('2027-01-02', 5, { cur: 'EUR' })], [bill('2027-01-08', 5000), bill('2027-01-10', 4000), bill('2027-01-09', undefined)], now)!;
  assert.equal(q.days, 6); assert.equal(q.spent, 21000); assert.equal(q.left, 24000); assert.equal(q.bills.length, 1); assert.equal(Math.round(q.perDay), 4167); assert.equal(Math.round(q.today), 3167); assert.ok(q.others);
  const paid = left(p, [sp('2027-01-04', 5000, { bill: true })], [], now)!; assert.equal(paid.today, paid.perDay); assert.equal(paid.left, 45000); assert.ok(!paid.others);
  assert.equal(left(p, [sp('2026-12-20', 55000)], [], now)!.today, -5000); assert.equal(left({ cur: 'RSD' }, [], [], now), null);
  const late = left(p, [], [bill('2026-12-28', 3000)], now)!; assert.equal(late.bills[0].sum, 3000);
});
test('stvarno stanje važi do sledeće plate', () => {
  const p: Pay = { day: 10, sum: 60000, cur: 'RSD', keep: 10000, now: { n: 12000, d: '2027-01-04', at: 1000 } }, q = left(p, [sp('2027-01-03', 500), sp('2027-01-04', 700, { id: '900' }), sp('2027-01-04', 600, { id: '1100-2' })], [], now)!; assert.equal(q.base, 12000); assert.equal(q.keep, 0); assert.equal(q.spent, 600); assert.equal(q.left, 11400); assert.equal(q.perDay, 2000);
  assert.equal(left(p, [], [], new Date(2027, 0, 10, 9))!.base, 60000); assert.equal(round(1234.567, 'RSD'), 1234); assert.equal(round(12.349, 'EUR'), 12.34);
});
test('brojilo: potrošnja na 30 dana, cena i greška u kucanju', () => {
  let m: Meter = { id: '1', name: 'Struja', unit: 'kWh', price: 10, reads: [] }; for (const [d, v] of [['2026-10-01', 1000], ['2026-10-31', 1300], ['2026-12-30', 1780]] as const) m = addRead(m, v, d)!;
  assert.deepEqual(uses(m).map(u => [u.n, u.days, u.month]), [[300, 30, 300], [480, 60, 240]]); assert.equal(change(m), -20); assert.equal(cost(m), 2400); assert.equal(since(m, now), 5); assert.equal(addRead(m, 1700, '2027-01-04'), null); assert.equal(addRead(m, 1800, '2026-12-30')!.reads.length, 3);
  assert.deepEqual(['12345', '012345,6', '0', '00000', '123,456', '12.345', 'abc', ''].map(readValue), [12345, 12345.6, 0, 0, 123.456, 12345, null, null]); assert.equal(num(12345.67), '12.345,7');
});
test('pitanje „koliko smem da potrošim”', () => {
  const v = { pay: { day: 10, sum: 60000, cur: 'RSD' }, spends: [], bills: [], parties: { list: [] }, boards: { list: [] }, cur: 'RSD', leave: { land: null, days: 0, list: [] }, papers: { list: [] }, pets: { list: [] }, baby: NO_BABY, work: { list: [], norm: 8 }, loans: { list: [] }, savers: { list: [] }, home: { people: [], list: [] }, urgent: { people: [] } } as unknown as More;
  for (const q of ['koliko smem da potrosim danas?', 'koliko još mogu da trošim?', 'koliko mi ostaje do plate?', 'how much can i spend today', 'wie viel kann ich heute ausgeben']) assert.equal(moreAnswer(plain(q), v, now), 'Danas još možeš 10.000 RSD. Do plate, 10. januar, ostaje 60.000 RSD.', q);
  assert.equal(moreAnswer(plain('koliko sam potrošio danas?'), v, now), null); assert.equal(moreAnswer(plain('koliko smem da potrosim?'), { ...v, pay: { cur: 'RSD' } }, now), null);
});
