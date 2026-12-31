import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import type { CalEvent, Task } from './brief.ts';
import { inYear, yearGrid } from './dnevnik.ts';
import { setLang } from './i18n.ts';
import { DROP, KEEP, leftovers, loadOf, settle, targets, unsettle } from './kraj.ts';
import { expand } from './repeat.ts';
import { FREE_TEMPLATES, mayAdd, saveTemplate, STARTERS, tasksOf, toLines } from './sabloni.ts';
import { statsOf, WEEKS } from './statistika.ts';
import { groupsOf, monthOf, reportHtml, type Spend } from './troskovi.ts';

afterEach(() => setLang('sr'));
const now = new Date(2026, 11, 30, 20, 0), D = '2026-12-30'; // sreda
const T = (id: string, p: Partial<Task> = {}): Task => ({ id, title: id, date: D, done: false, ...p });

test('završi dan: šta je ostalo i kuda može', () => {
  const list = [T('a'), T('gotovo', { done: true }), T('staro', { date: '2026-12-20' }), T('vreme', { time: '09:00' }), T('r', { every: [3] }), T('sutra', { date: '2026-12-31' })];
  assert.deepEqual(leftovers(list, now).map(t => t.id), ['vreme', 'a', 'staro']);
  assert.deepEqual(targets(now), ['2026-12-31', '2027-01-02', '2027-01-04']); assert.deepEqual(targets(new Date(2027, 0, 1, 20)), ['2027-01-02', '2027-01-04']); // petak: sutra je subota
  assert.deepEqual(targets(new Date(2027, 0, 2, 20)), ['2027-01-03', '2027-01-04', '2027-01-09']); assert.deepEqual(targets(new Date(2027, 0, 3, 20)), ['2027-01-04', '2027-01-09']);
  const picks = { a: '2026-12-31', staro: DROP, vreme: KEEP }, out = settle(list, picks);
  assert.deepEqual(out.map(t => [t.id, t.date]), [['a', '2026-12-31'], ['gotovo', D], ['vreme', D], ['r', D], ['sutra', '2026-12-31']]);
  const back = unsettle([...out.map(t => (t.id === 'a' ? { ...t, title: 'izmenjena' } : t)), T('nova')], list.filter(t => t.id === 'a' || t.id === 'staro'));
  assert.deepEqual(back.find(t => t.id === 'a'), T('a', { title: 'izmenjena' })); assert.ok(back.some(t => t.id === 'nova') && back.some(t => t.id === 'staro')); assert.equal(back.length, 7);
});
test('završi dan: koliko sutra čeka', () => {
  const at = (d: number, h: number) => new Date(2026, 11, d, h).getTime(), e = (id: string, start: number, end: number, allDay = false): CalEvent => ({ id, title: id, start, end, allDay });
  const day = '2026-12-31', events = [e('sastanak', at(31, 9), at(31, 11)), e('praznik', at(31, 0), at(32, 0), true), e('noć', at(31, 23), at(32, 3)), e('danas', at(30, 9), at(30, 10))];
  assert.deepEqual(loadOf(events, expand([T('x', { date: day, len: 45 }), T('g', { date: day, done: true }), T('r', { every: [4], len: 15 })], now), day), { n: 4, min: 120 + 60 + 45 + 15 });
  assert.deepEqual(loadOf([], [], day), { n: 0, min: 0 });
});
test('šabloni: redovi, vreme i granica', () => {
  assert.deepEqual(toLines('- Pasoš\n\n 2) Punjač \n• Lekovi\n18:00 trening\n2 jabuke'), ['Pasoš', 'Punjač', 'Lekovi', '18:00 trening', '2 jabuke']); assert.equal(toLines('a\n'.repeat(60)).length, 25);
  const t = { id: '1', title: 'Dan', lines: ['18:00 trening', '08:00 doručak', 'Pasoš', 'svaki dan vitamini'] };
  for (const key of [D, '2027-01-02']) { const l = tasksOf(t, key); assert.deepEqual(l.map(q => [q.title, q.time, q.date]).slice(0, 3), [['Trening', '18:00', key], ['Doručak', '08:00', key], ['Pasoš', undefined, key]]); assert.ok(l.every(q => q.date === key && !q.every && !q.done)); }
  for (const l of ['en', 'de', 'hu'] as const) { setLang(l); assert.deepEqual(tasksOf({ ...t, lines: ['18:00 yoga'] }, D).map(q => [q.title, q.time]), [['Yoga', '18:00']]); } setLang('sr');
  for (const [, lines] of STARTERS) assert.deepEqual(tasksOf({ ...t, lines }, D).map(q => q.title), lines); // primeri se ne pogrešno čitaju kao datum
  assert.deepEqual([mayAdd([], false), mayAdd([t], false), mayAdd([t], true)], [true, false, true]); assert.equal(FREE_TEMPLATES, 1);
  assert.deepEqual(saveTemplate([t], { ...t, title: 'x' }).map(q => q.title), ['x']); assert.equal(saveTemplate([t], { ...t, id: '2' }).length, 2);
});
test('statistika navike', () => {
  const s = statsOf({ id: 'h', title: 'h', days: ['2026-12-20', '2026-12-21', '2026-12-22', '2026-12-28', '2026-12-29'] }, now);
  assert.deepEqual([s.total, s.best, s.rate, s.top], [5, 3, 50, null]); // 5 od 10 dana, današnji još traje
  assert.equal(s.weeks.length, WEEKS); assert.ok(s.weeks.every(w => w.length === 7)); assert.deepEqual(s.weeks[25].map(d => d && d.on), [true, true, false, null, null, null, null]); assert.equal(s.weeks[25][0]!.key, '2026-12-28');
  assert.equal(statsOf({ id: 'h', title: 'h', days: ['2026-12-21', '2026-12-23', '2026-12-25', '2026-12-28', D], goal: 3 }, now).rate, 100);
  assert.deepEqual([statsOf({ id: 'h', title: 'h', days: [] }, now)].map(q => [q.total, q.best, q.rate, q.top])[0], [0, 0, null, null]);
  const spring = statsOf({ id: 'h', title: 'h', days: ['2026-03-28', '2026-03-29', '2026-03-30', '2026-10-24', '2026-10-25', '2026-10-26', '2026-10-27'] }, now); assert.equal(spring.best, 4); // pomeranje sata ne kida niz
});
test('troškovi: limit po grupama i PDF', () => {
  const S = (id: string, amount: number, p: Partial<Spend> = {}): Spend => ({ id, title: id, amount, cur: 'RSD', date: D, cat: 'hrana', ...p }), list = [S('Hleb', 300), S('<b>Kafa</b> & "co"', 700, { cat: 'kafa' }), S('nov', 9, { date: '2026-11-01' })], m = monthOf(list, now);
  assert.deepEqual(groupsOf(m, { kafa: 500, prevoz: 1000, hrana: 0 }, 'RSD').map(g => [g.cat, g.sum, g.part, g.limit, g.over]), [['kafa', 700, 1, 500, true], ['hrana', 300, 0.3, undefined, false], ['prevoz', 0, 0, 1000, false]]);
  assert.ok(groupsOf(m, { kafa: 5 }, 'EUR').every(g => !g.limit)); // limit u drugoj valuti se ne poredi
  const html = reportHtml(list, m, 'Troškovi <x>', c => c); assert.ok(!html.includes('<b>') && !html.includes('<x>') && html.includes('&#60;b&#62;Kafa') && html.includes('1.000 RSD') && !html.includes('nov</td>'));
});
test('godina u bojama', () => {
  const g = yearGrid(2027), n = g.flat().filter(Boolean).length; assert.deepEqual([g.length, g[0].length, n, g[28][1], g[30][11], yearGrid(2028)[28][1]], [31, 12, 365, null, '2027-12-31', '2028-02-29']);
  assert.deepEqual(inYear({ [D]: { m: 4 }, '2027-01-01': { m: 2 } }, 2026), [D]);
});
