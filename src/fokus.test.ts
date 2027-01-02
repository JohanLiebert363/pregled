import assert from 'node:assert/strict';
import test from 'node:test';
import { addDays, dayKey } from './brief.ts';
import { average, erase, findings, grid, type Journal, type Mood, needed, row, write } from './dnevnik.ts';
import { begin, type Focus, hours, leftIn, mmss, NONE, settle, stop, todayFocus, weekFocus } from './fokus.ts';

const now = new Date(2026, 11, 30, 18, 0), t = now.getTime(), D = '2026-12-30', back = (n: number) => dayKey(addDays(now, -n)); // sreda

test('fokus: kraj, prekid i pauza', () => {
  const on = begin(NONE, { min: 25, title: 'Učenje', task: { id: '1', date: D } }, t);
  assert.equal(leftIn(on.now!, t), 1500); assert.equal(mmss(1500), '25:00'); assert.equal(mmss(61), '1:01'); assert.equal(settle(on, t + 60e3), on);
  const end = settle(on, t + 9e6); assert.deepEqual(end, { now: null, days: { [D]: 25 }, last: { title: 'Učenje', min: 25, task: { id: '1', date: D } } }); assert.equal(settle(end, t + 9e6), end);
  assert.deepEqual(stop(on, t + 4 * 60e3).days, {}); assert.deepEqual(stop(on, t + 10.5 * 60e3).days, { [D]: 10 }); assert.deepEqual(stop(on, t + 26 * 60e3).days, { [D]: 25 });
  const rest = begin(end, { min: 5, title: '', pause: true }, t); assert.equal(rest.last, null); assert.deepEqual(settle(rest, t + 6 * 60e3).days, { [D]: 25 }); assert.deepEqual(stop(rest, t + 299e3).days, { [D]: 25 });
  assert.equal(todayFocus(settle(begin(end, { min: 45, title: '' }, t), t + 9e6), now), 70);
  // Preko ponoći se računa danu u kom je kraj, i kad se aplikacija otvori tek sutradan.
  const late = begin(NONE, { min: 25, title: '' }, new Date(2026, 11, 30, 23, 50).getTime()); assert.deepEqual(settle(late, t + 864e5).days, { '2026-12-31': 25 });
});
test('fokus: nedelja i zapis sati', () => {
  const f: Focus = { ...NONE, days: { [D]: 50, '2026-12-28': 25, '2026-12-27': 90 } };
  assert.deepEqual(weekFocus(f, now).days.map(d => d.n), [25, 0, 50, 0, 0, 0, 0]); assert.equal(weekFocus(f, now).sum, 75); assert.equal(weekFocus(f, now, 1).sum, 90);
  assert.deepEqual([hours(0), hours(45), hours(60), hours(200)], ['0 min', '45 min', '1 h', '3 h 20 min']);
});
test('dnevnik: upis, brisanje i niz', () => {
  let j = write({}, D, { m: 4 }); assert.deepEqual(j, { [D]: { m: 4 } }); j = write(j, D, { t: 'Lep dan' }); assert.deepEqual(j[D], { m: 4, t: 'Lep dan' }); j = write(j, D, { m: 2 }); assert.deepEqual(j[D], { m: 2, t: 'Lep dan' });
  assert.deepEqual(write(j, D, { t: ' ' })[D], { m: 2 }); assert.deepEqual(write({}, D, { t: 'bez ocene' }), {}); assert.equal(write({}, D, { m: 3, t: 'a'.repeat(900) })[D].t!.length, 500); assert.deepEqual(erase(j, D), {});
  assert.equal(row({ [back(1)]: { m: 3 }, [back(2)]: { m: 3 }, [back(4)]: { m: 3 } }, now), 2); assert.equal(average({ [D]: { m: 4 }, [back(1)]: { m: 3 }, [back(2)]: { m: 3 } }, [D, back(1), back(2), back(3)]), 3.3); assert.equal(average({}, [D]), null);
});
test('dnevnik: mesec počinje ponedeljkom', () => {
  const g = grid(now, 0); assert.deepEqual([g.y, g.m, g.weeks.length], [2026, 11, 5]); assert.deepEqual(g.weeks[0].slice(0, 2), [null, '2026-12-01']); assert.deepEqual(g.weeks[4], ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', null, null, null]);
  assert.deepEqual([grid(now, 12).y, grid(now, 12).m], [2025, 11]); assert.ok(grid(now, 10).weeks.every(w => w.length === 7));
});
test('dnevnik: šta ide uz bolje dane', () => {
  const j: Journal = {}, walk: string[] = []; for (let i = 0; i < 20; i++) { const good = i % 3 === 0; j[back(i)] = { m: (good ? 5 : 3) as Mood }; if (good) walk.unshift(back(i)); }
  const f = findings(j, {}, [{ id: '1', title: 'Šetnja', days: walk }, { id: '2', title: 'Čitanje', days: [back(1)] }], NONE, now);
  assert.equal(f[0].text, 'Bolji su ti dani kad je tu: šetnja.'); assert.ok(f.every(q => !q.text.includes('čitanje'))); // jedan dan nije dovoljan za zaključak
  assert.deepEqual(findings({ [D]: { m: 5 } }, {}, [], NONE, now), []); assert.equal(needed(j, now), 0); assert.equal(needed({ [D]: { m: 5 } }, now), 13);
  const flat: Journal = Object.fromEntries(Array.from({ length: 30 }, (_, i) => [back(i), { m: 3 as Mood }])); assert.deepEqual(findings(flat, {}, [{ id: '1', title: 'Šetnja', days: walk }], NONE, now), []);
});
