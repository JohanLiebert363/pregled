// Rutine, podsetnik za naviku i upis u nove alate jednom rečenicom.
import assert from 'node:assert/strict';
import test from 'node:test';
import type { Habit } from './navike.ts';
import { soon } from './rokovi.ts';
import { drop, endsAt, go, inRow, leftNow, moveStep, next, NO_ROUTINES, parseRoutine, parseStep, pause, runOf, save, start } from './rutine.ts';
import { NO_LOG } from './trening.ts';
import { entries, type Known } from './upis.ts';

const now = new Date('2027-01-04T11:20:00'), at = now.getTime(), MIN = 60e3;
test('rutina: koraci, pauza, kašnjenje i dan na kraju', () => {
  assert.deepEqual(parseStep('istezanje 5'), { t: 'Istezanje', min: 5 }); assert.deepEqual(parseStep('tuš 10 min'), { t: 'Tuš', min: 10 }); assert.deepEqual(parseStep('zubi'), { t: 'Zubi', min: 5 }); assert.equal(parseStep('7'), null); assert.equal(parseStep('san 500'), null);
  const p = parseRoutine('jutro: voda 1, tuš 10')!; assert.deepEqual(p, { name: 'Jutro', steps: [{ t: 'Voda', min: 1 }, { t: 'Tuš', min: 10 }] }); assert.deepEqual(parseRoutine('veče'), { name: 'Veče', steps: [] }); assert.equal(parseRoutine(' '), null);
  let v = start(save(NO_ROUTINES, { ...p, id: 'a' }), 'a', at); assert.equal(runOf(v)!.step.t, 'Voda'); assert.equal(endsAt(v.list[0], v.now!, at), at + 11 * MIN);
  v = pause(v, at + 30e3); assert.equal(leftNow(v.now!, at + 1e9), 30e3); v = go(v, at + 60e3); assert.equal(v.now!.end, at + 90e3); assert.equal(leftNow(v.now!, at + 120e3), -30e3);
  v = next(v, at + 2 * MIN); assert.equal(v.now!.end, at + 12 * MIN); v = next(v, at + 9 * MIN); assert.equal(v.now, null); assert.deepEqual(v.days.a, ['2027-01-04']); assert.equal(inRow(v, 'a', now), 1);
  let w = start({ ...v, days: {} }, 'a', at); w = next(next(w, at, true), at, true); assert.deepEqual(w.days, {}); assert.equal(start(save(NO_ROUTINES, { id: 'x', name: 'X', steps: [] }), 'x', at).now, null);
  assert.equal(moveStep(v.list[0], 1, -1).steps[0].t, 'Tuš'); assert.equal(moveStep(v.list[0], 0, -1), v.list[0]); assert.deepEqual(drop(v, 'a'), { list: [], now: null, days: {} });
});
test('podsetnik za naviku i rutinu: ne stiže kad je gotovo', () => {
  const h = (o: Partial<Habit>): Habit => ({ id: 'h', title: 'Čitanje', days: [], at: '21:00', ...o }), days = (q: Habit) => soon({ habits: [q] }, now).map(s => new Date(s.at).getDate());
  assert.deepEqual(days(h({})), [4, 5, 6, 7, 8, 9, 10]); assert.deepEqual(days(h({ days: ['2027-01-04'] })), [5, 6, 7, 8, 9, 10]); assert.deepEqual(days(h({ at: '08:00' }))[0], 5); assert.deepEqual(days(h({ at: undefined })), []);
  assert.deepEqual(days(h({ goal: 1, days: ['2027-01-04'] })), []); // cilj za ovu nedelju je ispunjen, a nova počinje 11. januara
  assert.equal(soon({ habits: [h({})] }, now, { navike: false }).length, 0);
  const r = { ...NO_ROUTINES, list: [{ id: 'a', name: 'Jutro', steps: [{ t: 'Voda', min: 1 }], at: '12:00' }], days: { a: ['2027-01-04'] } }; assert.equal(soon({ routines: r }, now).length, 6);
});
test('jedna rečenica ide pravo u alat', () => {
  const k: Known = { goals: [], log: NO_LOG, counters: [], subjects: [{ id: 'm', title: 'Matematika' }, { id: 'f', title: 'Fizika' }], things: [{ id: 'z', title: 'Zamena filtera' }] }, e = (t: string) => entries(t, now, '2027-01-04', k)?.map(q => q.kind).join() ?? null;
  assert.equal(e('tajmer 9 min testenina'), 'tajmer'); assert.equal(e('navij tajmer na 10 minuta'), 'tajmer'); assert.equal(e('set a timer for 5 min'), 'tajmer'); assert.equal(e('kupi tajmer'), null);
  assert.equal(e('mleko do petka u frižider'), 'ostava'); assert.equal(e('ostava: sir do 20.1.'), 'ostava'); assert.equal(e('stavi sliku na frižider'), null);
  assert.equal(e('želim slušalice 15000 din'), 'zelja'); assert.equal(e('želim da smršam 5 kg'), null); assert.equal(e('želim da trčim'), null);
  assert.deepEqual(entries('petica? ', now, '2027-01-04', k), null); assert.deepEqual(entries('ocena 5 iz matematike', now, '2027-01-04', k), [{ kind: 'ocena', id: 'm', n: 5 }]); assert.equal(e('4 iz fizike'), 'ocena'); assert.equal(e('ocena 5 iz hemije'), null);
  assert.equal(e('sipao sam 45 l za 8500 din, 123450 km'), 'gorivo'); assert.equal(e('tankovanje 45 l 123450 km'), 'gorivo'); assert.equal(e('popio sam 2 l vode posle 5 km'), e('popio sam 2 l vode posle 5 km') === 'gorivo' ? 'ne sme' : e('popio sam 2 l vode posle 5 km'));
  assert.deepEqual(entries('urađeno: zamena filtera', now, '2027-01-04', k), [{ kind: 'poslednji', id: 'z' }]); assert.equal(e('zamena filtera'), null); assert.equal(e('zubar u petak u 10'), null);
});
