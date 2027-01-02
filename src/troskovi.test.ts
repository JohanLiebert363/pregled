import assert from 'node:assert/strict';
import test, { afterEach } from 'node:test';
import { understand } from './assistant.ts';
import type { Message } from './dogovor';
import { setLang } from './i18n.ts';
import { already, billSpend, byDay, crossed, leftOf, monthOf, parseSpend, readPayment, type Spend, spendAnswer } from './troskovi.ts';

afterEach(() => setLang('sr'));
const now = new Date(2026, 11, 30, 18, 0), D = '2026-12-30';
const p = (s: string) => { const q = parseSpend(s, now); return q && [q.title, q.amount, q.cur, q.date, q.cat]; };
const bank = (text: string, from = 'BancaIntesa', app = 'SMS'): Message => ({ app, from, text, at: now.getTime(), kind: 'placanje' });
const pay = (text: string, from?: string, app?: string) => { const q = readPayment(bank(text, from, app)); return q && [q.title, q.amount, q.cur, q.cat]; };
const S = (id: string, amount: number, o: Partial<Spend> = {}): Spend => ({ id, title: id, amount, cur: 'RSD', date: D, cat: 'ostalo', ...o });

test('trošak iz rečenice', () => {
  assert.deepEqual(p('kafa 250'), ['Kafa', 250, 'RSD', D, 'kafa']);
  assert.deepEqual(p('250 din kafa'), ['Kafa', 250, 'RSD', D, 'kafa']);
  assert.deepEqual(p('potrošio sam 5.000 din na gorivo juče'), ['Gorivo', 5000, 'RSD', '2026-12-29', 'prevoz']);
  assert.deepEqual(p('platila sam 1.250,50 dinara za Maxi'), ['Maxi', 1250.5, 'RSD', D, 'hrana']);
  assert.deepEqual(p('večera 20 € 24. decembra'), ['Večera', 20, 'EUR', '2026-12-24', 'kafa']);
  assert.deepEqual(p('patike 8900 31. decembra'), ['Patike', 8900, 'RSD', '2025-12-31', 'odeca']); // budući datum je bio prošle godine
  assert.deepEqual(p('кафа 180'), ['Kafa', 180, 'RSD', D, 'kafa']);
  assert.equal(p('kafa'), null); assert.equal(p('250'), null); assert.equal(p(''), null); assert.equal(p('kafa 0'), null);
});
test('trošak na drugim jezicima', () => {
  setLang('en'); assert.deepEqual(p('spent $12.50 on lunch yesterday'), ['Lunch', 12.5, 'USD', '2026-12-29', 'kafa']);
  setLang('de'); assert.deepEqual(p('Tanken 60'), ['Tanken', 60, 'EUR', D, 'prevoz']); assert.deepEqual(p('gestern Rewe 32,40 €'), ['Rewe', 32.4, 'EUR', '2026-12-29', 'hrana']);
  setLang('hu'); assert.deepEqual(p('kávé 900'), ['Kávé', 900, 'HUF', D, 'kafa']);
});
test('asistent razume trošak i pitanje o njemu', () => {
  const u = (s: string) => understand(s, now, D);
  for (const s of ['potrošio sam 500 dinara na gorivo', 'dodaj trošak kafa 250', 'platila sam struju 4500']) { const a = u(s); assert.equal(a?.id, 'trosak', s); assert.ok(parseSpend((a as { text: string }).text, now), s); }
  assert.deepEqual(p('dodaj trošak kafa 250'), ['Kafa', 250, 'RSD', D, 'kafa']); assert.deepEqual(p('potrošila sam 900 na pice'), ['Pice', 900, 'RSD', D, 'kafa']);
  assert.deepEqual(u('koliko sam potrošio ovog meseca?'), { id: 'troskovi', today: false }); assert.deepEqual(u('koliko sam danas potrošila'), { id: 'troskovi', today: true });
  setLang('en'); assert.deepEqual(u('how much did I spend today?'), { id: 'troskovi', today: true }); assert.equal(u('I spent 20 dollars on fuel')?.id, 'trosak'); setLang('de'); assert.deepEqual(u('Wie viel habe ich diesen Monat ausgegeben?'), { id: 'troskovi', today: false }); assert.equal(u('Ich habe 20 Euro für Benzin ausgegeben')?.id, 'trosak'); setLang('hu'); assert.deepEqual(u('Mennyit költöttem ma?'), { id: 'troskovi', today: true });
  setLang('sr'); assert.equal(u('dodaj plati struju 15. januara')?.id, 'zapisi'); assert.equal(u('dodaj sutra u 18h trening')?.id, 'zapisi'); assert.notEqual(u('koliko je sati')?.id, 'troskovi');
});
test('plaćanje iz poruke banke', () => {
  assert.deepEqual(pay('Placeno karticom *1234: 1.250,00 RSD, MAXI 123 BEOGRAD, 30.12.2026 14:05. Raspolozivo 45.000,00 RSD'), ['Maxi', 1250, 'RSD', 'hrana']);
  assert.deepEqual(pay('Kupovina 2.340,50 RSD kod LIDL 0123 NOVI SAD, kartica *1234. Stanje: 10.000,00 RSD'), ['Lidl', 2340.5, 'RSD', 'hrana']);
  assert.deepEqual(pay('Raspolozivo stanje 45.000,00 RSD. Transakcija karticom: 890,00 RSD, mesto: OMV Zemun, 30.12.'), ['OMV Zemun', 890, 'RSD', 'prevoz']);
  assert.deepEqual(pay('Placanje karticom 1.250,00 RSD MAXI BEOGRAD. Raspolozivo 20.000,00 RSD'), ['Maxi Beograd', 1250, 'RSD', 'hrana']); assert.deepEqual(pay('PLACANJE KARTICOM 300,00 RSD STANJE 5.000,00 RSD'), ['Plaćanje karticom', 300, 'RSD', 'ostalo']);
  assert.deepEqual(pay('Placanje karticom 100,00 RSD. Hvala'), ['Plaćanje karticom', 100, 'RSD', 'ostalo']);
  assert.deepEqual(pay('You paid €4.50 at Costa Coffee with card 1234'), ['Costa Coffee', 4.5, 'EUR', 'kafa']);
  assert.deepEqual(pay('Kartenzahlung 23,90 EUR bei REWE am 30.12. Verfügbar 500,00 EUR', 'Sparkasse'), ['Rewe', 23.9, 'EUR', 'hrana']);
  assert.deepEqual(pay('RSD 1.250,00 with Visa ••1234', 'MAXI 123', 'Google Wallet'), ['Maxi', 1250, 'RSD', 'hrana']);
});
test('šta nije trošak', () => {
  for (const t of ['Placanje karticom 1.250,00 RSD je odbijeno', 'Vas kod za placanje 1.250,00 RSD kod MAXI je 123456', 'Uplata 50.000,00 RSD na racun', 'Povracaj 1.250,00 RSD na karticu', 'Your one-time passcode for the 20 EUR payment is 1234', 'Kupovina uz 20% popust, sve do 1.000 RSD', 'Platio sam karticom 2000 din, vrati mi sutra', 'I paid 20 EUR for you with my card', 'Sastanak u 14h', 'Stanje na kartici 45.000,00 RSD', 'Racun 4.500 RSD, kartica, dospeva 15.'])
    assert.equal(pay(t), null, t);
  assert.equal(pay('Vidimo se sutra', 'Ana', 'Google Wallet'), null);
});
test('isto plaćanje se upiše jednom', () => {
  const a = { ...readPayment(bank('Kupovina 890,00 RSD kod OMV'))!, id: '1' }, w = { ...readPayment(bank('890,00 RSD Visa', 'OMV', 'Google Wallet'))!, at: now.getTime() + 60e3 };
  assert.ok(already([a], w)); assert.ok(!already([a], { ...w, amount: 900 })); assert.ok(!already([a], { ...w, at: now.getTime() + 3600e3 })); assert.ok(!already([S('x', 890)], w)); // ručno upisan ostaje
  const b = { id: 'b', title: 'Struja', amount: 890, cur: 'RSD', due: D, day: 30, every: 'mesec' } as const;
  assert.equal(billSpend([a], b, now, 'n'), null); assert.deepEqual(billSpend([], b, now, 'n'), { id: 'n', title: 'Struja', amount: 890, cur: 'RSD', date: D, cat: 'dom', bill: true }); assert.equal(billSpend([], { ...b, amount: undefined }, now, 'n'), null);
});
test('mesec, limit i pragovi', () => {
  const list = [S('a', 1000, { cat: 'hrana', date: '2026-12-02' }), S('b', 3000, { cat: 'dom' }), S('c', 20, { cur: 'EUR' }), S('d', 500, { date: '2026-11-10' }), S('e', 700, { date: '2026-11-30' })], m = monthOf(list, now);
  assert.deepEqual([m.key, m.cur, m.total, m.others, m.before, m.cats.map(c => [c.cat, c.part])], ['2026-12', 'RSD', 4000, ['20 EUR'], 1200, [['dom', 0.75], ['hrana', 0.25]]]);
  assert.equal(monthOf(list, now, 1).total, 1200); assert.equal(monthOf(list, new Date(2026, 11, 15)).before, 500);
  assert.deepEqual(leftOf(m, { amount: 5000, cur: 'RSD' }, now), { left: 1000, part: 0.8, days: 2, perDay: 500 }); assert.equal(leftOf(m, { amount: 3500, cur: 'RSD' }, now)?.left, -500); assert.equal(leftOf(m, { amount: 0, cur: 'RSD' }, now), null); assert.equal(leftOf(m, { amount: 5, cur: 'EUR' }, now), null);
  const L = { amount: 1000, cur: 'RSD' as const }; assert.deepEqual([crossed(0, 700, L), crossed(700, 800, L), crossed(800, 900, L), crossed(700, 1200, L), crossed(1200, 1300, L)], [null, 80, null, 100, null]);
  assert.deepEqual(byDay(list).map(d => [d.key, d.rows.length]), [[D, 2], ['2026-12-02', 1], ['2026-11-30', 1], ['2026-11-10', 1]]);
  assert.equal(spendAnswer(list, { amount: 5000, cur: 'RSD' }, now, 'mesec'), 'Ovog meseca: 4.000 RSD + 20 EUR. Ostalo je 1.000 RSD, oko 500 RSD dnevno.'); assert.equal(spendAnswer([], { amount: 0, cur: 'RSD' }, now, 'danas'), 'Danas nema upisanih troškova.');
});
