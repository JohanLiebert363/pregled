import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readStatement, sortOut } from './izvod.ts';
import { addSpend, type Spend } from './troskovi.ts';

const now = new Date(2027, 0, 4, 11, 20), sp = (p: Partial<Spend>): Spend => ({ id: 'a', title: 'Maxi', amount: 1250, cur: 'RSD', date: '2027-01-02', cat: 'hrana', ...p });
test('srpska banka: redovi pre tabele, duguje i potražuje', () => {
  const s = readStatement('\uFEFFIzvod za račun;265-123;\r\nPeriod;01.12.2026 - 04.01.2027;\r\n\r\nDatum valute;Opis;Duguje;Potražuje;Valuta\r\n02.01.2027;"MAXI 123 BEOGRAD";1.250,00;;RSD\r\n03.01.2027.;ZARADA;;95.000,50;RSD\r\nUkupno;;1.250,00;95.000,50;\r\n', 'EUR')!;
  assert.deepEqual(s.lines, [{ date: '2027-01-02', title: 'Maxi 123 Beograd', amount: 1250, cur: 'RSD', in: false }, { date: '2027-01-03', title: 'Zarada', amount: 95000.5, cur: 'RSD', in: true }]); assert.equal(s.blind, false); assert.equal(s.lost, 1);
});
test('Revolut i američki datum', () => {
  const s = readStatement('Type,Started Date,Completed Date,Description,Amount,Fee,Currency,State\nCARD_PAYMENT,2026-12-30 10:11:12,2026-12-31 08:00:00,Lidl,-12.50,0.00,EUR,COMPLETED\nTOPUP,2027-01-01 10:00:00,2027-01-01 10:00:00,Top-Up,100.00,0.00,EUR,COMPLETED\n', 'RSD')!;
  assert.deepEqual(s.lines.map(l => [l.date, l.title, l.amount, l.cur, l.in]), [['2026-12-30', 'Lidl', 12.5, 'EUR', false], ['2027-01-01', 'Top-Up', 100, 'EUR', true]]);
  assert.deepEqual(readStatement('Date,Description,Amount\n12/31/2026,Coffee,"1,234.50"\n01/02/2027,Tea,3.00\n', 'USD')!.lines.map(l => [l.date, l.amount, l.cur, l.in]), [['2026-12-31', 1234.5, 'USD', false], ['2027-01-02', 3, 'USD', false]]);
});
test('nemačka banka', () => { const s = readStatement('Buchungstag;Empfänger;Verwendungszweck;Betrag (EUR)\n31.12.26;REWE SAGT DANKE;Karte 1234567890;-23,90\n', 'RSD')!; assert.deepEqual(s.lines, [{ date: '2026-12-31', title: 'Rewe Sagt Danke', amount: 23.9, cur: 'EUR', in: false }]); });
test('nije izvod', () => { assert.equal(readStatement('Title,Done\nHleb,1\n', 'RSD'), null); assert.equal(readStatement('', 'RSD'), null); });
test('već upisano se preskače, ali dva ista plaćanja ostaju dva', () => {
  const l = (date: string) => ({ date, title: 'Kafić', amount: 1250, cur: 'RSD' as const, in: false }), r = sortOut({ lines: [l('2027-01-03'), l('2027-01-03'), { ...l('2027-02-01') }, { ...l('2027-01-02'), in: true }], lost: 0, blind: false }, [sp({ title: 'Kafić', cat: 'zabava' })], now);
  assert.deepEqual([r.twice, r.out.length, r.later, r.in.length, r.out[0].cat], [1, 1, 1, 1, 'zabava']);
});
test('izabrana grupa se pamti', () => { const l = addSpend([sp({ title: 'Cvećara', cat: 'dom' })], sp({ id: 'b', title: 'cvećara', cat: 'ostalo' })); assert.equal(l[1].cat, 'dom'); assert.equal(addSpend([], sp({ title: 'Cvećara', cat: 'ostalo' }))[0].cat, 'ostalo'); });
