import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setLang, words } from './i18n.ts';
import { addGuests, byDay, FOOD, food, fresh, jobsAhead, type Kind, KINDS, nextParty, parseCost, parseGuests, sum, turnGuest } from './proslava.ts';
import { addCards, clearDone, COLS, dropCard, inCol, moveCard, ready, type Boards } from './tabla.ts';

const now = new Date(2027, 0, 4, 11, 20), same = (s: string) => s;
test('gosti iz jedne rečenice ili spiska', () => {
  assert.deepEqual(parseGuests('Petrovići 4, ana, Marko i Jovan'), [{ name: 'Petrovići', n: 4 }, { name: 'Ana', n: 1 }, { name: 'Marko', n: 1 }, { name: 'Jovan', n: 1 }]); assert.deepEqual(parseGuests('Kovács x3\nteta Mira i deca 3'), [{ name: 'Kovács', n: 3 }, { name: 'Teta Mira i deca', n: 3 }]); assert.deepEqual(parseGuests(' , 5 '), []); assert.deepEqual(parseGuests('Ana 0'), [{ name: 'Ana', n: 1 }]);
  let p = fresh('slava', 'Slava', '2027-01-20', '1', same); p = addGuests(p, parseGuests('Petrovići 4, Ana'), 1); p = addGuests(p, parseGuests('ana, Mira'), 2); assert.deepEqual(p.guests.map(g => g.name), ['Petrovići', 'Ana', 'Mira']);
  p = turnGuest(p, p.guests[0].id); p = turnGuest(turnGuest(p, p.guests[1].id), p.guests[1].id); const s = sum({ ...p, costs: [{ id: 'a', t: 'x', sum: 1000, paid: true }, { id: 'b', t: 'y', sum: 3000 }] }); assert.deepEqual([s.yes, s.wait, s.no, s.cost, s.paid, s.each], [4, 1, 1, 4000, 1000, 1000]); assert.equal(sum(p).each, 0);
});
test('trošak', () => { assert.deepEqual(parseCost('torta 5.000 din'), { t: 'Torta', sum: 5000 }); assert.deepEqual(parseCost('muzika: 300,5 €'), { t: 'Muzika', sum: 300.5 }); assert.deepEqual(parseCost('sala 120 000'), { t: 'Sala', sum: 120000 }); for (const t of ['torta', '5000', 'torta 0', '']) assert.equal(parseCost(t), null, t); });
test('poslovi po danima i redosled proslava', () => {
  const p = fresh('slava', 'Slava', '2027-01-10', '1', same), l = jobsAhead(p, now); assert.equal(l[0].late, true); assert.equal(l[0].date, '2027-01-04'); assert.deepEqual(l.at(-1), { t: 'Spremi sto', i: 6, date: '2027-01-09', late: false });
  const v = { list: [fresh('zurka', 'Staro', '2026-05-01', 'a', same), fresh('svadba', 'Kasnije', '2027-09-01', 'b', same), p] }; assert.deepEqual(byDay(v, now).map(q => q.title), ['Slava', 'Kasnije', 'Staro']); assert.equal(nextParty(v, now)?.id, '1');
  assert.deepEqual(food(10).map(f => f.n), [3.5, 2, 1.5, 1.5, 8]); assert.equal(food(1)[0].n, 0.5);
});
test('tabla: kartice kroz kolone', () => {
  let v: Boards = { list: [{ id: 't', title: 'Kupatilo', cards: [] }] }; v = addCards(v, 't', 'pločice\n\n slavina ', 0, 1); assert.deepEqual(inCol(v.list[0], 0).map(c => c.t), ['Pločice', 'Slavina']);
  v = moveCard(v, 't', '1-0', 2, 5); v = moveCard(v, 't', '1-1', 2, 9); assert.deepEqual(inCol(v.list[0], 2).map(c => c.id), ['1-1', '1-0']); assert.equal(ready(v.list[0]), 1);
  v = moveCard(v, 't', '1-0', 1, 10); assert.equal('at' in inCol(v.list[0], 1)[0], false); assert.equal(clearDone(v, 't').list[0].cards.length, 1); assert.equal(dropCard(v, 't', '1-0').list[0].cards.length, 1); assert.equal(moveCard(v, 't', 'nema', 1, 1).list[0], v.list[0]);
});
test('spisak poslova, hrana i kolone imaju prevod', () => { setLang('sr'); const all = [...(Object.keys(KINDS) as Kind[]).flatMap(k => [KINDS[k].name, ...KINDS[k].jobs.map(j => j[0])]), ...FOOD.map(f => f[0]), ...COLS, 'Čeka se', 'Dolazi', 'Ne dolazi', 'Gosti', 'Šta treba', 'Troškovi', 'Koliko hrane']; for (const t of all) assert.ok(words().has(t), t); });
