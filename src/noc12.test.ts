// Pitanja o alatima, upis merenja i poklona jednom rečenicom i pretraga kroz nove alate.
import assert from 'node:assert/strict';
import test from 'node:test';
import { NO_LOG } from './trening.ts';
import { toolAnswer, type Tools } from './odgovori.ts';
import { type Pile, search } from './trazi.ts';
import { entries, type Known } from './upis.ts';

const now = new Date(2027, 0, 4, 11, 20), D = '2027-01-04';
const v: Tools = {
  warranties: { list: [{ id: '1', title: 'Frižider', from: '2026-03-10', months: 24, note: 'fioka u hodniku' }, { id: '2', title: 'Telefon', from: '2024-01-01', months: 24 }] }, car: { fills: [], due: { registracija: '2027-01-15', osiguranje: '2027-01-01' } },
  gifts: { list: [{ id: '1', who: 'Ana', what: 'Crveni šal' }, { id: '2', who: 'Ana', what: 'Knjiga', got: 'dat', y: 2026 }] }, dates: [{ id: '1', title: 'Anin rođendan', md: '01-15', yearly: true }], travels: { list: [{ id: 'a', title: 'Beč', from: '2027-01-08', to: '2027-01-10', cur: 'EUR', plan: [], paid: [] }] },
  pantry: { list: [{ id: '1', title: 'Mleko', until: '2027-01-05' }, { id: '2', title: 'Pirinač' }], log: {} }, readings: { list: [{ k: 'pritisak', at: new Date(2027, 0, 3, 8).getTime(), a: 128, b: 82 }] }, grades: { scale: 'pet', list: [{ id: 'm', title: 'Matematika', marks: [{ id: '1', n: 5, d: D }, { id: '2', n: 4, d: D }], exam: '2027-01-11' }] },
  debts: { list: [{ id: '1', who: 'Marko', n: 1500, cur: 'RSD', d: D }, { id: '2', who: 'Jelena', n: -20, cur: 'EUR', d: D }] }, things: { list: [{ id: '1', title: 'Zamena filtera', every: 90, log: ['2026-12-25'] }] }, bills: [{ id: '1', title: 'Film', amount: 10, cur: 'EUR', due: '2027-01-20', day: 20, every: 'mesec' }], titles: { kind: 'knjiga', list: [{ id: '1', kind: 'knjiga', name: 'Derviš i smrt', at: 0 }] }, menu: { recipes: [{ id: 'r', name: 'Pasulj', items: [] }], plan: { [D]: ['r'] } },
};
const none: Tools = { warranties: { list: [] }, car: { fills: [], due: {} }, gifts: { list: [] }, dates: [], travels: { list: [] }, pantry: { list: [], log: {} }, readings: { list: [] }, grades: { scale: 'pet', list: [] }, debts: { list: [] }, things: { list: [] }, bills: [], titles: { kind: 'knjiga', list: [] }, menu: { recipes: [], plan: {} } };
const ask = (q: string) => toolAnswer(q, v, now);
const CASES: [string, RegExp][] = [
  ['Do kada važi garancija za frižider?', /Frižider: garancija važi do 10\. mart 2028.*fioka/], ['garancija za telefon?', /istekla 1\. januar 2026/], ['kad ističe registracija', /Registracija: 15\. januar, za 11 dana/], ['kad ističe osiguranje?', /rok je prošao/],
  ['šta da kupim Ani', /^Ana: Crveni šal\. Anin rođendan, za 11 dana\.$/], ['ideje za poklon?', /Crveni šal/], ['kad putujem?', /Beč: polazak za 4 dana/], ['koliko još do puta', /Beč/], ['kad idem u Beč?', /Beč/],
  ['koliki mi je prosek iz matematike?', /Matematika: prosek 4,50/], ['koliki mi je prosek', /Ukupan prosek je 4,50/], ['kad je ispit?', /Matematika: ispit je za 7 dana/], ['koliki mi je pritisak?', /128\/82/],
  ['ko mi duguje?', /Duguje ti: Marko 1\.500 RSD/], ['kome dugujem?', /Duguješ: Jelena 20 EUR/], ['koliko mi duguje Marko?', /Duguje ti: Marko/], ['kad sam poslednji put menjao filter?', /Zamena filtera: 25\. decembar, pre 10 dana/], ['koliko plaćam pretplate?', /120 EUR/],
  ['šta ima u frižideru?', /Mleko, Pirinač.*Prvo potroši: Mleko/], ['imam li mleka?', /Ima: Mleko, rok je 5\. januar/], ['šta da čitam?', /Derviš i smrt/], ['šta je danas za ručak?', /Pasulj/], ['who owes me?', /Marko/], ['when does the registration expire?', /15\. januar/], ['wann läuft die Versicherung ab?', /rok je prošao/],
];
test('pitanja o alatima', () => { for (const [q, rx] of CASES) assert.match(ask(q) ?? 'nema odgovora', rx, q); });
test('ostala pitanja ne dira', () => {
  for (const q of ['šta imam večeras?', 'šta treba da kupim?', 'kakvo je vreme sutra?', 'koliki je pritisak u gumama?', 'kad je zubar?', 'koliko sam potrošio ovog meseca?', 'koliko puta sam trčao?', 'šta imam danas?', 'registracija auta u petak', 'vrati dug Marku', 'poklon za Anu u petak', 'imam li obaveza sutra?', 'koliko je 5 puta 6?', 'koliko je sati?']) assert.equal(ask(q), null, q);
  for (const [q] of CASES) assert.equal(toolAnswer(q, none, now), null, q);
});
test('merenje i poklon jednom rečenicom', () => {
  const k: Known = { goals: [], log: NO_LOG, counters: [] }, e = (t: string) => entries(t, now, D, k);
  assert.deepEqual(e('pritisak 130/85 72'), [{ kind: 'merenje', r: { k: 'pritisak', a: 130, b: 85, p: 72 } }]); assert.deepEqual(e('šećer 5,6'), [{ kind: 'merenje', r: { k: 'secer', a: 5.6 } }]); assert.deepEqual(e('temperatura 37,2'), [{ kind: 'merenje', r: { k: 'temp', a: 37.2 } }]); assert.equal(e('temperatura 20'), null); assert.equal(e('šećer 1kg')?.[0].kind === 'merenje', false);
  assert.deepEqual(e('poklon za Anu: crveni šal'), [{ kind: 'poklon', g: { who: 'Ana', what: 'Crveni šal' } }]); assert.equal(e('poklon za Anu'), null); assert.equal(e('kupi poklon'), null);
});
test('pretraga vidi i alate', () => {
  const p: Pile = { tasks: [], events: [], notes: [], shop: [], bills: [], spends: [], habits: [], journal: {}, ...v, travels: { list: [{ ...v.travels.list[0], note: 'Hotel Sacher', plan: [{ id: 's', d: '2027-01-09', t: 'Muzej', time: '10:00' }] }] }, wishes: { wait: 30, list: [{ id: 'w', title: 'Slušalice', from: D, wait: 30 }] } };
  const kinds = (q: string) => search(p, q).map(g => g.kind); assert.ok(kinds('muzej').includes('put')); assert.ok(kinds('sacher').includes('put')); assert.ok(kinds('šal').includes('poklon')); assert.ok(kinds('mleko').includes('ostava')); assert.ok(kinds('frižider').includes('garancija')); assert.ok(kinds('slušalice').includes('zelja')); assert.ok(kinds('derviš').includes('naslov'));
});
