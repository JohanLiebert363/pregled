// Bilans i poređenje cena.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { plain } from './assistant.ts';
import { NO_BABY } from './beba.ts';
import { balance, endIncome, firstMonth, type Income, incomesIn, mainCur, moved, parseIncome, saidIncome, usual } from './bilans.ts';
import { type More, moreAnswer } from './recenice.ts';
import { NO_LOG } from './trening.ts';
import type { Spend } from './troskovi.ts';
import { entries } from './upis.ts';
import { ranked, readPack } from './uporedi.ts';

const now = new Date(2027, 0, 4, 11, 20), inc = (o: Partial<Income>): Income => ({ id: '1', title: 'Plata', amount: 90000, cur: 'RSD', date: '2026-10-31', ...o }), sp = (date: string, amount: number, o: Partial<Spend> = {}): Spend => ({ id: `${date}${amount}`, title: 'Maxi', amount, cur: 'RSD', date, cat: 'hrana', ...o });
const v = { list: [inc({ every: true }), inc({ id: '2', title: 'Bicikl', amount: 15000, date: '2026-12-20' }), inc({ id: '3', title: 'Posao', amount: 100, cur: 'EUR', date: '2026-12-21' })] }, spends = [sp('2026-11-05', 50000), sp('2026-12-10', 120000, { cat: 'dom' }), sp('2026-12-11', 30, { cur: 'EUR' }), sp('2027-01-02', 4000)];
test('mesečni prihod, kraći meseci i kraj', () => {
  assert.deepEqual(['2026-09', '2026-10', '2026-11', '2027-02'].map(m => incomesIn(v, m).map(i => i.date)), [[], ['2026-10-31'], ['2026-11-30'], ['2027-02-28']]);
  const e = endIncome(v, '1', '2027-01'); assert.equal(e.list[0].until, '2026-12'); assert.deepEqual([incomesIn(e, '2026-12').length, incomesIn(e, '2027-01').length], [3, 0]); assert.equal(endIncome(v, '1', '2026-10').list.length, 2); assert.equal(moved('2027-01', -13), '2025-12');
});
test('bilans meseca, druge valute i ono što tek stiže', () => {
  const d = balance(v, spends, '2026-12', 'RSD', now); assert.deepEqual([d.in, d.out, d.left, d.others, d.cats[0].cat], [105000, 120000, -15000, ['70 EUR'], 'dom']);
  const j = balance(v, spends, '2027-01', 'RSD', now); assert.deepEqual([j.in, j.out, j.soon, j.part], [0, 4000, 90000, undefined]);
  assert.deepEqual(usual(v, spends, 'RSD', now), { n: 2, in: 97500, out: 85000, left: 12500 }); assert.equal(usual({ list: [] }, spends, 'RSD', now), null); assert.equal(firstMonth(v, spends, now), '2026-10'); assert.equal(mainCur({ list: [] }, [], 'EUR'), 'EUR');
});
test('upis prihoda rečenicom, a ostalo ostaje kako je bilo', () => {
  const p = (t: string) => { const i = parseIncome(t, now, 'RSD'); return i && [i.title, i.amount, i.cur, i.date]; }, e = (t: string) => entries(t, now, '2027-01-04', { goals: [], log: NO_LOG, counters: [] })?.[0];
  assert.deepEqual(p('plata 90000'), ['Plata', 90000, 'RSD', '2027-01-04']); assert.deepEqual(p('prodaja bicikla 15.000 juče'), ['Prodaja bicikla', 15000, 'RSD', '2027-01-03']); assert.deepEqual(p('5000'), ['Prihod', 5000, 'RSD', '2027-01-04']); assert.equal(p('plata'), null);
  assert.deepEqual(e('stigla mi je plata 90000'), { kind: 'prihod', i: { title: 'Plata', amount: 90000, cur: 'RSD', date: '2027-01-04' } }); assert.equal((e('zaradio sam 3000 din od časova') as { i: Income }).i.title, 'Časova'); assert.equal(e('primila sam 100 evra')?.kind, 'prihod');
  for (const t of ['dobio sam 5 iz fizike', 'primio sam 3 paketa', 'plata stiže 10.', 'potrošio sam 500 din na kafu', 'koliko sam zaradio?', 'kafa 250']) assert.notEqual(e(t)?.kind, 'prihod', t); assert.equal(saidIncome('dobio sam popust 500 din', now, 'RSD'), null);
});
test('pitanje o zaradi', () => {
  const m = { incomes: v, spends, cur: 'RSD', parties: { list: [] }, boards: { list: [] }, leave: { land: null, days: 0, list: [] }, papers: { list: [] }, pets: { list: [] }, baby: NO_BABY, work: { list: [], norm: 8 }, loans: { list: [] }, savers: { list: [] }, home: { people: [], list: [] }, urgent: { people: [] } } as unknown as More, ask = (t: string) => moreAnswer(plain(t), m, now);
  assert.equal(ask('koliko sam zaradio prošlog meseca?'), 'Prošli mesec: stiglo 105.000 RSD, otišlo 120.000 RSD, a otišlo je više za 15.000 RSD.'); assert.match(ask('koliki su mi prihodi')!, /^Ovaj mesec: stiglo 0 RSD/); assert.equal(ask('koliko sam potrošio'), null);
});
test('cene po kilogramu, litru i komadu', () => {
  const r = (t: string) => { const p = readPack(t); return p && [Math.round(p.n * 1e4) / 1e4, p.unit, p.price]; };
  assert.deepEqual(['500 g 250', '1,5l 189', '6x0,33 l 420 din', '10 kom 320', '420 za 2 kg', '1.5 l 1.200 din', '0,75 l 9,99'].map(r), [[0.5, 'kg', 250], [1.5, 'l', 189], [1.98, 'l', 420], [10, 'kom', 320], [2, 'kg', 420], [1.5, 'l', 1200], [0.75, 'l', 9.99]]); for (const t of ['mleko', '500 g', '250', '0 g 100', '5 sati 300']) assert.equal(readPack(t), null, t);
  const g = ranked(['500 g 250', '1 kg 400', '10 kom 320'].map(t => readPack(t)!)); assert.deepEqual(g.map(q => [q.unit, q.list.map(p => [p.i, p.best, p.over, Math.round(p.loss)])]), [['kg', [[1, true, 0, 0], [0, false, 25, 50]]], ['kom', [[2, false, 0, 0]]]]);
});
