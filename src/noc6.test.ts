// Mesečni kalendar i istorija urađenog.
import assert from 'node:assert/strict';
import test from 'node:test';
import type { Task } from './brief.ts';
import { asText, brief, cellsOf, doneDays, heat, itemsOn, often, type Sources } from './mesecni.ts';
import { NO_SCHOOL, NO_SHIFTS } from './smene.ts';

const T = (id: string, p: Partial<Task>): Task => ({ id, title: id, date: '2027-01-14', done: false, ...p });
const v: Sources = { stored: [T('a', { time: '09:00' }), T('p', { date: '2027-01-04', every: [4], doneOn: ['2027-01-07'] }), T('star', { date: '2027-01-02' }), T('gotov', { date: '2027-01-02', done: true })], history: { '2027-01-02': { d: [{ id: 'gotov', t: 'Gotov', h: 10 }], p: 2 } }, events: [{ id: 'e', title: 'Let', start: new Date('2027-01-13T22:00').getTime(), end: new Date('2027-01-14T06:00').getTime(), allDay: false }], dates: [{ id: 'd', title: 'Ana', md: '01-14', year: 1990, yearly: true }], bills: [{ id: 'b', title: 'Struja', cur: 'RSD', due: '2027-01-14', day: 14, every: 'mesec' }], shifts: NO_SHIFTS, school: NO_SCHOOL, spends: [{ id: '1', title: 'x', amount: 2000, cur: 'RSD', date: '2027-01-02', cat: 'ostalo' }, { id: '2', title: 'y', amount: 1000, cur: 'RSD', date: '2027-01-03', cat: 'ostalo' }, { id: '3', title: 'z', amount: 50, cur: 'EUR', date: '2027-01-03', cat: 'ostalo' }], habits: [{ id: 'h', title: 'Voda', days: ['2027-01-02'] }, { id: 'i', title: 'Hod', days: [] }], journal: { '2027-01-02': { m: 4 } } };

test('mesec počinje ponedeljkom i ima cele nedelje', () => { const c = cellsOf(2027, 0); assert.equal(c.length, 35); assert.deepEqual(c.slice(0, 5), [null, null, null, null, '2027-01-01']); assert.equal(c.filter(Boolean).length, 31); assert.equal(cellsOf(2028, 1).filter(Boolean).length, 29); });
test('dan skuplja sve izvore po vremenu, a ponavljanje ide i daleko unapred', () => {
  assert.deepEqual(itemsOn(v, '2027-01-14', '2027-01-04').map(i => [i.kind, i.title, i.time]), [['datum', 'Ana', undefined], ['racun', 'Struja', undefined], ['dogadjaj', 'Let', undefined], ['obaveza', 'p', undefined], ['obaveza', 'a', '09:00']]);
  assert.deepEqual(itemsOn(v, '2027-05-06', '2027-01-04').map(i => i.task?.id), ['p@2027-05-06']); assert.equal(itemsOn(v, '2027-01-07', '2027-01-04')[0].task!.done, true);
  assert.deepEqual(itemsOn(v, '2027-01-02', '2027-01-04').map(i => [i.kind, i.title]), [['obaveza', 'star'], ['uradjeno', 'Gotov']]);
});
test('troškovi, navike i raspoloženje po danima', () => {
  const d = ['2027-01-02', '2027-01-03']; assert.deepEqual(heat(v, 'troskovi', d, 'RSD'), { '2027-01-02': { n: 2000, part: 1 }, '2027-01-03': { n: 1000, part: 0.5 } }); assert.deepEqual(heat(v, 'navike', d, 'RSD'), { '2027-01-02': { n: 1, part: 0.5 } }); assert.equal(heat(v, 'dnevnik', d, 'RSD')['2027-01-02'].part, 0.8);
  assert.deepEqual([950, 9500, 12000, 1.5e6, 2000].map(brief), ['950', '9,5k', '12k', '1,5M', '2k']); assert.equal(asText('Danas', itemsOn(v, '2027-01-02', '2027-01-04')), 'Danas\n• star\n✓ Gotov');
});
test('urađeno: pretraga i ono što se ponavlja', () => {
  const h = { '2027-01-01': { d: [{ id: '1', t: 'Šetnja', h: 9 }, { id: '2', t: 'Banka', h: 12 }], p: 2 }, '2027-01-02': { d: [{ id: '1', t: 'šetnja', h: 9 }], p: 1 }, '2027-01-03': { d: [{ id: '1', t: 'Šetnja', h: 9 }], p: 1 } };
  assert.deepEqual(doneDays(h).map(d => d.key), ['2027-01-03', '2027-01-02', '2027-01-01']); assert.equal(doneDays(h)[2].list[0].t, 'Banka'); assert.deepEqual(doneDays(h, 'setnj').length, 3); assert.deepEqual(doneDays(h, 'xyz'), []); assert.deepEqual(often(h).map(q => q.n), [3]);
});
