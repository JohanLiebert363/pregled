import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Task } from './brief.ts';
import { addDebt, NO_DEBTS, parseDebt, people, settle, share, totals } from './dugovi.ts';
import { addCards, answer, dueOf, known, readLines } from './kartice.ts';
import { bare, boxes, inTag, lists, NO_MATRIX, place, tagsOf } from './liste.ts';
import { NO_LOG } from './trening.ts';
import { entries } from './upis.ts';
import { beginFast, endFast, H, moveStart, NO_FASTS, weekFasts } from './post.ts';

const now = new Date(2027, 0, 1, 12, 0), D = '2027-01-01', T = (id: string, title: string, p: Partial<Task> = {}): Task => ({ id, title, date: D, done: false, ...p });
test('liste: oznake iz naziva', () => {
  assert.deepEqual(tagsOf('Plati porez #posao #Kuća, #1 #posao'), ['posao', 'Kuća']); assert.equal(bare('Plati porez #posao danas #2'), 'Plati porez danas #2'); assert.equal(bare('#posao'), '#posao'); assert.equal(inTag('a #Kuća', 'kuca'), true); assert.deepEqual(tagsOf('kod C#net'), []);
  assert.deepEqual(lists([T('1', 'a #posao'), T('2@x', 'b #Posao'), T('2@y', 'b #Posao'), T('3', 'c #dom'), T('4', 'd #dom', { done: true })]), [{ tag: 'posao', n: 2 }, { tag: 'dom', n: 1 }]);
});
test('matrica: pretpostavka i premeštanje', () => {
  const l = [T('1', 'a', { uporno: true }), T('2', 'b', { date: '2027-01-20', poeni: 50 }), T('3', 'c'), T('4', 'd', { date: '2027-01-10' }), T('5', 'e', { done: true }), T('6', 'f', { date: '2027-06-01' })], b = boxes(l, NO_MATRIX, now, []);
  assert.deepEqual([b.a, b.b, b.c, b.d].map(q => q.map(t => t.id).join()), ['1', '2', '3', '4']); const m = place({ put: { nema: 'a' } }, l[2], 'b', l); assert.deepEqual(m, { put: { 3: 'b' } }); assert.equal(boxes(l, m, now, []).b.length, 2); assert.equal(boxes(l, NO_MATRIX, now, ['3']).a.length, 2);
});
test('dugovi: rečenica, stanje i izmirenje', () => {
  const a = parseDebt('Ana mi duguje 500 din za picu', 'EUR', [])!; assert.deepEqual(a, { who: 'Ana', n: 500, cur: 'RSD', what: 'picu' }); let v = addDebt(NO_DEBTS, a, now); v = addDebt(v, { who: 'Marko', n: 10, cur: 'EUR' }, now);
  assert.deepEqual(parseDebt('dugujem Marku 30 eur', 'RSD', v.list), { who: 'Marko', n: -30, cur: 'EUR' }); assert.deepEqual(parseDebt('I owe Sam 5 eur for coffee', 'RSD', []), { who: 'Sam', n: -5, cur: 'EUR', what: 'coffee' }); assert.equal(parseDebt('kupi hleb 50 din', 'RSD', []), null); assert.equal(parseDebt('Ana mi duguje', 'RSD', []), null);
  v = addDebt(v, { who: 'Marko', n: -30, cur: 'EUR' }, now); assert.deepEqual(people(v).find(p => p.who === 'Marko')!.sums, [{ cur: 'EUR', n: -20 }]); assert.deepEqual(totals(v), [{ cur: 'RSD', me: 500, them: 0 }, { cur: 'EUR', me: 0, them: 20 }]);
  v = settle(v, 'Marko', now, 'Izmireno'); assert.deepEqual(people(v).find(p => p.who === 'Marko')!.sums, []); assert.equal(people(v)[0].who, 'Ana'); assert.equal(share(1000, 2), 333.33);
});
test('dug i iz običnog reda', () => { const e = entries('Ana mi duguje 500 din', now, D, { goals: [], log: NO_LOG, counters: [] }); assert.equal(e?.[0].kind, 'dug'); assert.equal(entries('vrati dug Ani', now, D, { goals: [], log: NO_LOG, counters: [] }), null); });
test('kartice: uvoz, kutije i red', () => {
  const r = readLines('der Hund - pas\nKatze: mačka\n\nsamo pitanje\na-b = c'); assert.deepEqual(r, { ok: [['der Hund', 'pas'], ['Katze', 'mačka'], ['a-b', 'c']], bad: ['samo pitanje'] });
  const d = addCards({ id: 'd', name: 'n', cards: [] }, [...r.ok, r.ok[0]], now); assert.equal(d.cards.length, 3); let v = answer({ decks: [d], days: {} }, 'd', d.cards[0].id, 'da', now); assert.deepEqual([v.decks[0].cards[0].box, v.decks[0].cards[0].due, v.days[D]], [1, '2027-01-02', 1]); assert.equal(dueOf(v.decks[0], D).length, 2);
  v = answer(v, 'd', d.cards[0].id, 'lako', now); assert.equal(v.decks[0].cards[0].box, 3); assert.equal(known(v.decks[0]), 1); assert.equal(answer(v, 'd', d.cards[0].id, 'ne', now).decks[0].cards[0].due, D);
});
test('post: početak, kraj i nedelja', () => {
  const t = now.getTime(); let v = beginFast(NO_FASTS, t - 15 * H); assert.equal(beginFast(v, t), v); v = moveStart(v, H, t); assert.equal(v.now!.from, t - 14 * H); assert.equal(moveStart(v, -40 * H, t).now!.from, t - 24 * H); v = endFast(v, t); assert.deepEqual([v.now, v.list.length], [null, 1]); assert.deepEqual(weekFasts(v, now).at(-1), { k: D, h: 14, met: true }); assert.equal(endFast(beginFast(NO_FASTS, t), t + 60e3).list.length, 0);
});
