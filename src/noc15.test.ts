import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lastMonth, type Loan, monthly, owed, paid, readRate, run } from './kredit.ts';
import { addItem, clearDone, items, parts, tickItem, toItems } from './zapisi.ts';

test('kredit: poznata rata, ukupna kamata i ranija otplata', () => {
  const t = { sum: 10000, rate: 6, n: 60 }; assert.equal(monthly(t), 193.33);
  const r = run(t); assert.equal(r.months, 60); assert.ok(Math.abs(r.interest - 1599.68) < 0.5); assert.equal(r.left.at(-1), 0);
  const more = run(t, 50); assert.ok(more.months < 60 && more.interest < r.interest);
  assert.equal(monthly({ sum: 1200, rate: 0, n: 12 }), 100); assert.deepEqual(run({ sum: 1200, rate: 0, n: 12 }), { months: 12, interest: 0, left: [1100, 1000, 900, 800, 700, 600, 500, 400, 300, 200, 100, 0] });
  assert.equal(run({ sum: 1000, rate: 0, n: 3 }).months, 3);
});
test('kredit: koliko je plaćeno i kad je kraj', () => {
  const l: Loan = { id: '1', title: 'Auto', sum: 1200, rate: 0, n: 12, cur: 'EUR', from: '2026-11' };
  assert.equal(paid(l, new Date(2027, 0, 4)), 3); assert.equal(owed(l, new Date(2027, 0, 4)), 900); assert.equal(paid(l, new Date(2026, 9, 4)), 0); assert.equal(owed(l, new Date(2026, 9, 4)), 1200); assert.equal(paid(l, new Date(2030, 0, 1)), 12); assert.equal(owed(l, new Date(2030, 0, 1)), 0);
  assert.equal(lastMonth(l, 12), '2027-10'); assert.equal(readRate('6,5%'), 6.5); assert.equal(readRate('0'), 0); assert.equal(readRate('dosta'), null); assert.equal(readRate('500'), null);
});
test('beleške: spisak u tekstu', () => {
  const t = toItems('Kupovina #kuća\n- mleko\n\n2. hleb'); assert.equal(t, 'Kupovina #kuća\n[ ] mleko\n\n[ ] hleb');
  assert.deepEqual(items(t).map(q => [q.i, q.t, q.on]), [[1, 'mleko', false], [3, 'hleb', false]]);
  const done = tickItem(t, 1); assert.equal(items(done)[0].on, true); assert.equal(tickItem(done, 1), t); assert.equal(clearDone(done), 'Kupovina #kuća\n\n[ ] hleb');
  assert.equal(items(addItem(t, ' jaja\n')).length, 3); assert.deepEqual(parts('[x] prvo\n[ ] drugo\n[ ] '), { title: 'prvo', rest: 'drugo' });
  assert.equal(addItem('Spisak\n[ ] ', 'mleko'), 'Spisak\n[ ] mleko');
  assert.equal(items('obična [x] beleška').length, 0); assert.equal(toItems(t), t); assert.deepEqual(items('- [x] iz druge aplikacije').map(q => q.on), [true]);
});
