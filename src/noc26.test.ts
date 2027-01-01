import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TOOLS, tryToday } from './alati.ts';
import { setLang, tr } from './i18n.ts';
import { bought, type Bought, byShelf, NO_BOUGHT, ORDER, shelf, suggest, unbought } from './police.ts';
import type { Buy } from './shop.ts';

const buy = (title: string, done = false): Buy => ({ id: title, title, done }), day = (n: number) => new Date(2027, 0, n, 12);
test('stavke idu na svoju policu, na sva četiri jezika', () => {
  const T: Record<string, string> = { 'Voće i povrće': 'jabuke, 2 kg banana, krompir, crni luk, paprika, salata, tomatoes, Kartoffeln, Äpfel, hagyma, paradicsom, šargarepa, pečurke', Pekara: 'hleb, kifle, burek, bread, Brötchen, kenyér', 'Meso i riba': 'pileće belo meso, mleveno meso, šunka, ćevapi, losos, chicken, Hähnchen, csirkemell', 'Mleko i jaja': 'mleko, 2 l mleka, jogurt, kisela pavlaka, sir, jaja, krem sir, eggs, Käse, Milch, tej, tojás',
    'Ostava#polica': 'brašno, šećer, so, ulje, pirinač, kafa, čaj, med, kokosovo mleko, kisele krastavce, testenina, prašak za pecivo, rice, Mehl, Reis, kávé, liszt, olaj, kikiriki puter', 'Slatko i grickalice': 'čokolada, keks, čips, cookies, Schokolade, csoki', 'Piće': 'sok od jabuke, kisela voda, pivo, vino, beer, Wasser, ásványvíz, sör', Zamrznuto: 'sladoled, zamrznut grašak, frozen peas, Eis', 'Kućna hemija': 'toalet papir, kese za smeće, deterdžent, sunđer, papirni ubrusi, toilet paper, Klopapier, mosószer', Nega: 'šampon, pasta za zube, sapun, vlažne maramice, toothpaste, Seife, fogkrém', 'Beba i ljubimci': 'pelene, hrana za mace, granule za psa, diapers, Windeln', 'Ostalo#polica': 'poklon za Anu, sveska' };
  for (const [name, l] of Object.entries(T)) for (const t of l.split(', ')) assert.equal(shelf(t), name, t);
  assert.deepEqual(byShelf(['Hleb', 'Jabuke', 'Sveska', 'Kifle'].map(t => buy(t))).map(g => [g.name, g.items.length]), [['Voće i povrće', 1], ['Pekara', 2], ['Ostalo#polica', 1]]);
});
test('police imaju prevod', () => { for (const l of ['en', 'de', 'hu'] as const) { setLang(l); for (const n of ORDER) assert.notEqual(tr(n), n.split('#')[0], `${l}: ${n}`); } setLang('sr'); });
test('predlog: bar dve kupovine i skoro prošao uobičajen razmak', () => {
  let v: Bought = NO_BOUGHT; for (const d of [1, 8, 15]) v = bought(v, '2 l mleka', day(d)); v = bought(v, 'Mleka', day(15)); v = bought(v, 'Hleb', day(14)); v = bought(v, 'Hleb', day(15)); v = bought(v, 'Šampon', day(1));
  assert.deepEqual(Object.values(v.log).map(q => [q.t, q.d.length]), [['Mleka', 3], ['Hleb', 2], ['Šampon', 1]]);
  assert.deepEqual(suggest(v, [], day(15)), []); assert.deepEqual(suggest(v, [], day(16)), ['Hleb']); assert.deepEqual(suggest(v, [], day(21)), ['Mleka', 'Hleb']); assert.deepEqual(suggest(v, [buy('3 l mleka'), buy('Hleb', true)], day(21)), ['Hleb']); assert.deepEqual(suggest(v, [], new Date(2027, 5, 1)), []);
  const back = unbought(bought(v, 'Šampon', day(20)), 'Šampon', day(20)); assert.deepEqual(back.log.sampon.d, ['2027-01-01']); assert.equal(unbought(bought(NO_BOUGHT, 'Sir', day(2)), 'sir', day(2)).log.sir, undefined); assert.equal(bought(NO_BOUGHT, '  ', day(1)), NO_BOUGHT);
});
test('svaki dan po jedan alat koji nije otvoren', () => {
  const seen = new Set<string>(); for (let d = 1; d <= 20; d++) seen.add(tryToday([], day(d), false)![0]); assert.ok(seen.size >= 15, String(seen.size)); for (const k of ['ciklus', 'dugovi', 'merenja', 'slozi', 'mapa']) assert.ok(!seen.has(k));
  assert.equal(tryToday([], new Date(2027, 0, 5, 1), true)![0], tryToday([], new Date(2027, 0, 5, 23), true)![0]); assert.equal(tryToday(TOOLS.map(t => t[0]), day(1), true), undefined); const a = tryToday([], day(3), true)![0]; assert.notEqual(tryToday([a], day(3), true)![0], a);
});
