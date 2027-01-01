import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { GROUPS, type ProWin } from './alati.ts';
import { NO_BABY } from './beba.ts';
import { NO_LEAVE } from './odmor.ts';
import { glance, type Shown } from './pogled.ts';

const now = new Date(2027, 0, 4, 11, 20), at = (h: number, m = 0) => new Date(2027, 0, 4, h, m).getTime();
const none = { smarts: { list: [] }, lents: { list: [] }, circle: { list: [] }, plants: { list: [] }, quits: { list: [] }, incomes: { list: [] }, church: { side: null }, someday: { list: [] }, times: { list: [], spans: [] }, body: { list: [] }, leave: NO_LEAVE, boards: { list: [] }, clubs: { list: [] }, pay: { cur: 'RSD' }, meters: { list: [] }, spends: [], bills: [], parties: { list: [] }, tasks: [], water: { goal: 8, days: {} }, baby: NO_BABY, work: { list: [], norm: 8 }, debts: { list: [] }, savers: { list: [] }, loans: { list: [] }, pets: { list: [] }, house: { list: [], people: [] }, papers: { list: [] }, readings: { list: [] }, grades: { scale: 'pet', list: [] }, fasts: { goal: 14, now: null, list: [] }, challenges: { list: [] }, travels: { list: [] }, pantry: { list: [], log: {} }, shifts: { list: [], cycle: [], start: '', swap: {}, show: true }, school: { list: [], show: true }, world: { list: [] }, menu: { recipes: [], plan: {} }, decks: { decks: [], days: {} }, food: { list: [], goal: null }, energy: { days: {} }, pills: { list: [], took: {} }, routines: { list: [], now: null, days: {} }, counters: [], diary: false } as unknown as Shown;
test('prazan alat ćuti, i nijedan ne pada', () => { for (const [k] of GROUPS.flatMap(g => g[1])) assert.equal(glance(k, none, now), k === 'voda' ? '0 od 8' : '', k); });
test('stanje omiljenih alata', () => {
  const v: Shown = { ...none, water: { goal: 8, days: { '2027-01-04': 3 } }, baby: { ...NO_BABY, list: [{ t: at(9), k: 'leva' }] }, work: { norm: 8, list: [{ id: 'a', from: at(8), pause: 0 }] }, papers: { list: [{ id: 'p', title: 'Pasoš', until: '2027-02-10' }] }, debts: { list: [{ id: '1', who: 'Ana', n: -20, cur: 'EUR', d: '2027-01-01' }] }, world: { list: ['Asia/Tokyo'] }, savers: { list: [{ id: 's', title: 'More', n: 20, step: 5, grow: false, cur: 'EUR', done: { 1: 'd' } }] } };
  for (const [k, rx] of [['voda', /^3 od 8$/], ['beba', /^Obrok pre 2 h 20 min$/], ['radno', /^Na poslu 3 h 20 min$/], ['dokumenta', /^Pasoš, za 37 dana$/], ['dugovi', /^Duguješ: 20 EUR$/], ['svet', /^Tokio \d\d:\d\d$/], ['stednja', /^More, 5%$/]] as [ProWin, RegExp][]) assert.match(glance(k, v, now), rx, k);
  assert.match(glance('beba', { ...v, baby: { ...v.baby, sleep: at(11) } }, now), /^Spava od 11:00$/);
});
test('sve što glavni ekran čuva čita se odjednom na početku', () => {
  const s = readFileSync(new URL('../App.tsx', import.meta.url), 'utf8'), first = s.match(/const saved = preload\(\[(.*?)\]\);/)![1].split(',').map(k => k.trim()), name: Record<string, string> = { SPENDS: "'troskovi'", JOURNAL: "'dnevnik'" };
  assert.equal(new Set(first).size, first.length); for (const m of s.matchAll(/useStored(?:<(?:[^<>]|<[^<>]*>)*>)?\(('[a-z-]+'|[A-Z]+)/g)) assert.ok(first.includes(m[1]) || first.includes(name[m[1]] ?? ''), `${m[1]} se čita posebno, pa se ceo ekran crta još jednom`);
});
