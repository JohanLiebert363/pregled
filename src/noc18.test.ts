import assert from 'node:assert/strict';
import { NO_LEAVE } from './odmor.ts';
import { test } from 'node:test';
import type { Baby } from './beba.ts';
import { toolAnswer, type Tools } from './odgovori.ts';
import { type More, quick } from './recenice.ts';
import { type Pile, search } from './trazi.ts';
import { entries, type Known } from './upis.ts';
import { NO_LOG } from './trening.ts';

const now = new Date(2027, 0, 4, 11, 20), at = (h: number, m = 0) => new Date(2027, 0, 4, h, m).getTime();
const baby: Baby = { name: 'Luka', sleep: null, ml: 90, list: [{ t: at(1), k: 'san', to: at(5) }, { t: at(6), k: 'leva' }, { t: at(7), k: 'mokra' }, { t: at(9, 20), k: 'flasica', ml: 120 }] };
const more: More = {
  parties: { list: [] }, boards: { list: [] }, cur: 'RSD', leave: NO_LEAVE, papers: { list: [{ id: 'p', title: 'Pasoš', until: '2028-05-10' }, { id: 'l', title: 'Lična karta', until: '2026-12-01' }] }, pets: { list: [{ id: 'm', name: 'Maza', kind: 'macka', care: { vakcina: { last: '2026-02-01', every: 365 }, buve: { last: '2026-12-01', every: 30 } }, kg: [{ d: '2027-01-02', v: 4.2 }] }] }, baby,
  work: { norm: 8, rate: 10, cur: 'EUR', list: [{ id: '1', from: at(8) - 864e5, to: at(16) - 864e5, pause: 0 }, { id: '2', from: at(8), pause: 0 }] }, loans: { list: [{ id: 'k', title: 'Auto', sum: 1200, rate: 0, n: 12, cur: 'EUR', from: '2026-11' }] }, savers: { list: [{ id: 's', title: 'More', n: 20, step: 5, grow: false, cur: 'EUR', done: { 1: 'd', 2: 'd' } }] },
  home: { people: [], list: [{ id: 'c', title: 'Pranje sudova', room: 'Kuhinja', every: 1, size: 2, log: [] }] }, urgent: { blood: 'A+', people: [] },
};
const base: Tools = { warranties: { list: [] }, car: { fills: [], due: {} }, gifts: { list: [] }, dates: [], travels: { list: [] }, pantry: { list: [], log: {} }, readings: { list: [] }, grades: { scale: 'pet', list: [] }, debts: { list: [] }, things: { list: [] }, bills: [], titles: { kind: 'knjiga', list: [] }, menu: { recipes: [], plan: {} } };
const ask = (q: string) => toolAnswer(q, { ...base, more }, now);
test('pitanja o novijim alatima', () => {
  for (const [q, rx] of [['koliko je sati u Tokiju?', /^Tokio: \d\d:\d\d(, sutra)?\.$/], ['koliko je sati u Njujorku', /^Njujork: /], ['what time is it in London?', /^London: /], ['kad ističe pasoš?', /Pasoš: važi do 10\. maj 2028/], ['do kada važi lična karta', /isteklo 1\. decembar 2026/], ['koja mi je krvna grupa?', /Krvna grupa: A\+/],
    ['kad je beba jela?', /Poslednji obrok: 09:20, pre 2 h.*Danas obroka: 2, 120 ml.*desna/], ['koliko je Luka spavao?', /Danas: 4 h/], ['koliko pelena je beba imala?', /pelena: 1/], ['kad Maza prima vakcinu?', /^Maza: Vakcina 1\. februar\.$/], ['šta treba Mazi?', /buva i krpelja kasni 4 dana, Vakcina/], ['koliko je Maza teška?', /4,2 kg/],
    ['koliko sam radila danas?', /Danas na poslu: 3 h 20 min/], ['koliko sati sam radio ovog meseca?', /Na poslu: 11 h 20 min, dana 2\. Zarada: 113 EUR/], ['kolika je rata za kredit?', /Auto: rata 100 EUR, još 900 EUR/], ['koliko sam uštedela za more?', /More: 10 EUR od 100 EUR/], ['šta treba da sredim u kući?', /Pranje sudova/]] as [string, RegExp][]) assert.match(ask(q) ?? 'nema odgovora', rx, q);
});
test('ostalo ne dira', () => { for (const q of ['koliko je sati?', 'kakvo je vreme u Londonu?', 'šta imam danas?', 'koliko sam potrošio?', 'kad je zubar?', 'šta da kuvam?', 'koliko sam puta trčao?', 'beba kod doktora u petak', 'pasoš obnoviti sutra']) assert.equal(ask(q), null, q); });
test('upis jednom rečenicom', () => {
  const k = { pets: more.pets, baby: 'Luka', chores: more.home.list };
  for (const [t, e] of [['beba 120 ml', { kind: 'beba', k: 'flasica', ml: 120 }], ['Luka popio 90 ml mleka', { kind: 'beba', k: 'flasica', ml: 90 }], ['beba leva', { kind: 'beba', k: 'leva' }], ['beba je zaspala', { kind: 'beba', k: 'san' }], ['beba se probudila', { kind: 'beba', k: 'budna' }], ['beba mokra pelena', { kind: 'beba', k: 'mokra' }], ['Maza 4,2 kg', { kind: 'ljubimac', id: 'm', kg: 4.2 }], ['Maza primila vakcinu', { kind: 'ljubimac', id: 'm', care: 'vakcina' }],
    ['stigla sam na posao', { kind: 'smena', what: 'dolazak' }], ['došao sam na posao', { kind: 'smena', what: 'dolazak' }], ['kraj posla', { kind: 'smena', what: 'odlazak' }], ['Clock out.', { kind: 'smena', what: 'odlazak' }], ['pauza na poslu', { kind: 'smena', what: 'pauza' }], ['urađeno: pranje sudova', { kind: 'kuca', id: 'c' }]] as const) assert.deepEqual(quick(t, k), e, t);
  for (const t of ['beba kod doktora u 10', 'beba pregled sutra', 'Maza vakcina u petak u 10', 'Maza vakcina', 'kupi Mazi hranu 2 kg', 'kraj posla u 16h', 'na posao u 8', 'leva cipela', 'urađeno: nešto drugo', 'kupi 2 kg brašna']) assert.equal(quick(t, k), null, t);
  const known: Known = { goals: [], log: NO_LOG, counters: [], ...k }; assert.deepEqual(entries('beba 120 ml, Maza 4,3 kg', now, '2027-01-04', known)?.map(e => e.kind), ['beba', 'ljubimac']);
});
test('pretraga nalazi nove alate', () => { const p = { tasks: [], events: [], notes: [], dates: [], shop: [], bills: [], spends: [], habits: [], journal: {}, papers: more.papers, pets: more.pets, chores: more.home, loans: more.loans, savers: more.savers } as unknown as Pile; for (const [q, k] of [['pasos', 'dokument'], ['maza', 'ljubimac'], ['sudova', 'kuca'], ['auto', 'kredit'], ['more', 'stednja']]) assert.ok(search(p, q).some(g => g.kind === k), q); });
