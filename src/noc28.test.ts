// Gde ide vreme, težina i obimi.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { waiting } from './alati.ts';
import { plain } from './assistant.ts';
import { NO_BABY } from './beba.ts';
import { addProject, addSpan, clock, dropProject, live, NO_TIMES, report, start, stop, type Times, today, week } from './projekti.ts';
import { type More, moreAnswer, quick } from './recenice.ts';
import { addBody, type Body, NO_BODY, plot, readBody, shift, signed, trend } from './telo.ts';
import { NO_LOG } from './trening.ts';
import { entries } from './upis.ts';

const now = new Date(2027, 0, 4, 11, 20), at = (d: number, h: number, m = 0) => new Date(2027, 0, d, h, m).getTime();
const base = addProject(addProject(NO_TIMES, 'nemački', 'n')!, 'Posao', 'p')!;
test('jedno po jedno: drugo merenje zaustavi prvo, a slučajan dodir se ne pamti', () => {
  let v = start(base, 'n', at(4, 9)); v = start(v, 'p', at(4, 10)); assert.equal(v.spans[0].to, at(4, 10)); assert.equal(live(v)!.p, 'p');
  v = start(v, 'n', at(4, 10) + 30e3); assert.equal(v.spans.length, 2); v = stop(v, at(4, 11)); assert.equal(live(v), undefined); assert.equal(today(v, now).all, 120);
  assert.equal(addProject(v, 'NEMAČKI', 'x'), null); assert.equal(addProject(v, '  ', 'x'), null); assert.deepEqual([dropProject(v, 'n').spans.length, dropProject(v, 'n').list.length], [0, 1]);
});
test('preko ponoći se deli na dva dana i dve nedelje', () => {
  const v: Times = { ...base, spans: [{ id: 'a', p: 'n', from: at(3, 23), to: at(4, 1, 30) }] }; assert.equal(today(v, now).all, 90);
  const w = week(v, now), p = week(v, now, 1); assert.deepEqual([w.from, w.to, w.all, w.days[0], p.all, p.days[6], p.to], ['2027-01-04', '2027-01-10', 90, 90, 60, 60, '2027-01-03']); assert.match(report(w), /Nemački: 1 h 30 min/);
});
test('ručni upis ne ide u budućnost ni preko postojećeg', () => {
  const v = addSpan(base, 'n', 'juče 14-15:30', now); assert.ok(typeof v === 'object' && v.spans[0].to! - v.spans[0].from === 90 * 6e4);
  assert.equal(addSpan(v as Times, 'p', 'juče 15-16', now), 'preklop'); assert.equal(addSpan(base, 'n', '11-12', now), 'loše'); assert.equal(addSpan(base, 'n', 'nešto', now), 'loše'); assert.equal(addSpan(start(base, 'p', at(4, 9)), 'n', '10-11', now), 'preklop');
});
test('sat na ekranu', () => assert.deepEqual([0, 65e3, 3661e3, -5].map(clock), ['00:00', '01:05', '1:01:01', '00:00']));
test('rečenice i pitanja o vremenu', () => {
  const timed = base.list.map(p => ({ id: p.id, title: p.name })), q = (t: string) => quick(t, { timed }); assert.deepEqual(q('meri nemački'), { kind: 'meri', id: 'n' }); assert.deepEqual(q('track posao.'), { kind: 'meri', id: 'p' }); assert.deepEqual(q('zaustavi merenje'), { kind: 'meri' });
  assert.equal(q('stani'), null); assert.equal(q('meri struk'), null); assert.equal(q('krećem na put sutra'), null); assert.equal(quick('zaustavi merenje', {}), null);
  const v = { times: { ...base, spans: [{ id: 'a', p: 'n', from: at(4, 9), to: at(4, 10) }, { id: 'b', p: 'n', from: at(2, 9), to: at(2, 11) }] }, parties: { list: [] }, boards: { list: [] }, cur: 'RSD', leave: { land: null, days: 0, list: [] }, papers: { list: [] }, pets: { list: [] }, baby: NO_BABY, work: { list: [], norm: 8 }, loans: { list: [] }, savers: { list: [] }, home: { people: [], list: [] }, urgent: { people: [] }, body: { list: [{ k: 'tezina', d: '2027-01-03', v: 72.4 }] } } as unknown as More, ask = (t: string) => moreAnswer(plain(t), v, now);
  assert.equal(ask('koliko sam učio nemački danas?'), 'Nemački: danas 1 h.'); assert.equal(ask('koliko vremena ide na nemački?'), 'Nemački: ove nedelje 1 h.'); assert.equal(ask('koliko sam učio nemački prošle nedelje?'), 'Nemački: prošle nedelje 2 h.'); assert.equal(ask('koliko košta nemački?'), null);
  assert.equal(ask('kolika mi je težina?'), 'Težina: 72,4 kg, 3. januar.');
});
test('čeka te: merenje koje traje, i ono zaboravljeno', () => {
  const none = { decks: { decks: [], days: {} }, things: { list: [] }, fasts: { goal: 14 as const, now: null, list: [] }, menu: { recipes: [], plan: {} } } as unknown as Parameters<typeof waiting>[0], w = (h: number) => waiting({ ...none, times: start(base, 'n', at(4, h)) }, now).filter(q => q.win === 'projekti').map(q => [q.title, q.sub]);
  assert.deepEqual(w(10), [['Nemački', 'Meri se: 1 h 20 min']]); assert.deepEqual(w(1), [['Nemački', 'Da li je zaustavljanje zaboravljeno?']]);
});
test('telo: čitanje, mere i greške', () => {
  assert.deepEqual(['72,4', '72.4 kg', '160 lb', '84 cm', '7', '999', 'abc', '70-80'].map(t => readBody(t, 'tezina')), [72.4, 72.4, 72.6, null, null, null, null, null]); assert.deepEqual(['84', '32 in', '32"', '80 kg'].map(t => readBody(t, 'struk')), [84, 81.3, 81.3, null]);
});
test('telo: kretanje je ravnije od merenja, a promena se ne pokazuje prerano', () => {
  let v: Body = NO_BODY; for (let i = 0; i < 31; i++) { const d = new Date(2026, 11, 5 + i), k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; v = addBody(v, 'tezina', k, 80 - i * 0.1 + (i % 2 ? 0.8 : -0.8)); }
  const t = trend(v, 'tezina'), jump = (f: (q: typeof t[0]) => number) => Math.max(...t.slice(1).map((q, i) => Math.abs(f(q) - f(t[i])))); assert.equal(t.length, 31); assert.ok(jump(q => q.t) < jump(q => q.v) / 3); const m = shift(v, 'tezina', 30, now)!; assert.ok(m < -1.5 && m > -3.5, `${m}`);
  assert.equal(shift(addBody(addBody(NO_BODY, 'struk', '2027-01-03', 84), 'struk', '2027-01-04', 83), 'struk', 30, now), null); assert.equal(shift(NO_BODY, 'struk', 7, now), null);
  const p = plot(v, 'tezina', now); assert.ok(p.every(q => [q.x, q.y, q.t].every(n => n >= 0 && n <= 1))); assert.equal(addBody(v, 'tezina', '2027-01-04', 70).list.length, 31); assert.deepEqual([1.25, -0.4, 0].map(signed), ['+1,3', '−0,4', '0']);
});
test('težina iz rečenice, osim kad postoji cilj za nju', () => {
  const e = (t: string, goals: never[] = []) => entries(t, now, '2027-01-04', { goals, log: NO_LOG, counters: [] }); assert.deepEqual(e('težina 72,4'), [{ kind: 'telo', k: 'tezina', v: 72.4 }]); assert.deepEqual(e('struk mi je 84 cm.'), [{ kind: 'telo', k: 'struk', v: 84 }]); assert.notDeepEqual(e('težina paketa 5 kg')?.[0]?.kind, 'telo');
});
