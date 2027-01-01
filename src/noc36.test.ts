import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addFriend, callDay, type Friend, named, NO_CIRCLE, saidTalk, talked, toCall } from './krug.ts';
import { addLent, late, type Lent, lentText, NO_LENTS, outNow, parseLent, whoHas } from './pozajmljeno.ts';
import { moreAnswer, type More } from './recenice.ts';
import { soon } from './rokovi.ts';
import { dayKey } from './brief.ts';
import { entries } from './upis.ts';
import { NO_LOG } from './trening.ts';

const now = new Date(2027, 0, 4, 11, 20), T = '2027-01-04'; // ponedeljak
const le = (o: Partial<Lent> = {}): Lent => ({ id: '1', what: 'Bušilica', who: 'Marko', d: '2027-01-01', ...o }), fr = (o: Partial<Friend> = {}): Friend => ({ id: 'a', name: 'Ana', every: 14, log: ['2026-12-20'], d: '2026-12-01', ...o });
test('stvar, osoba i dan iz jedne rečenice', () => {
  assert.deepEqual(parseLent('bušilica, Marko do petka', now), { what: 'Bušilica', who: 'Marko', back: '2027-01-08' }); assert.deepEqual(parseLent('knjiga', now), { what: 'Knjiga', who: '' }); assert.deepEqual(parseLent('Vodič do zvezda, Ana', now), { what: 'Vodič do zvezda', who: 'Ana' }); assert.equal(parseLent(' , ', now), null);
  const v = addLent(addLent(NO_LENTS, { what: 'A', who: '' }, now)!, { what: 'B', who: '', back: '2027-01-03' }, new Date(+now + 1))!; assert.deepEqual(outNow(v, now).map(l => l.what), ['B', 'A']); assert.equal(late(v, now).length, 1);
  assert.deepEqual([lentText(le(), now), lentText(le({ back: '2027-01-02' }), now), lentText(le({ back: T, mine: true }), now)], ['kod: Marko, već 3 dana', 'kod: Marko, kasni 2 dana', 'od: Marko, danas se vraća']);
  assert.deepEqual(['ko ima busilicu', 'sta je kod marka', 'ko ima kljuc'].map(q => whoHas(q, { list: [le()] }, now).length), [1, 1, 0]);
});
test('kad je vreme da se javiš', () => {
  assert.equal(callDay(fr()), '2027-01-03'); assert.equal(callDay(fr({ log: [], d: T })), '2027-01-11'); assert.equal(toCall({ list: [fr()] }, now).length, 1); assert.equal(toCall(talked({ list: [fr()] }, ['a'], T), now).length, 0);
  assert.equal(addFriend({ list: [fr()] }, 'ana', 'x', now), null); assert.equal(addFriend(NO_CIRCLE, 'baka', 'x', now)!.list[0].name, 'Baka');
});
test('rečenica o razgovoru prepoznaje ime u padežu', () => {
  const l = [{ id: 'a', name: 'Ana' }, { id: 'm', name: 'Marko' }, { id: 'b', name: 'Baka' }];
  assert.deepEqual(['Čula sam se sa Anom', 'pričao sam s Markom', 'zvala sam baku', 'talked to Marko'].map(t => saidTalk(t, l)), [['a'], ['m'], ['b'], ['m']]);
  for (const t of ['zvala sam banku', 'čuti se sa Anom sutra', 'pričao sam sa šefom', 'da li sam zvala Anu?']) assert.equal(saidTalk(t, l), null, t);
  assert.deepEqual(named('kad sam se čuo sa Markom', l), ['m']); assert.deepEqual(entries('zvao sam Anu', now, T, { goals: [], log: NO_LOG, counters: [], friends: l }), [{ kind: 'krug', ids: ['a'] }]);
});
test('podsetnici: dan ranije i na dan, a za ljude jedan i bez imena', () => {
  const l = soon({ lents: { list: [le({ back: '2027-01-08' }), le({ id: '2', done: T, back: '2027-01-09' })] } }, now); assert.deepEqual(l.map(q => dayKey(new Date(q.at))), ['2027-01-07', '2027-01-08']);
  const c = soon({ circle: { list: [fr(), fr({ id: 'm', name: 'Marko' })] } }, now); assert.equal(c.length, 1); assert.equal(new Date(c[0].at).getHours(), 18); assert.doesNotMatch(c[0].title + c[0].body, /Ana|Marko/);
});
test('odgovori na pitanja', () => {
  const v = { lents: { list: [le()] }, circle: { list: [fr()] }, papers: { list: [] }, pets: { list: [] } } as unknown as More;
  assert.match(moreAnswer('ko ima busilicu', v, now)!, /Marko/); assert.match(moreAnswer('sta sam pozajmio', v, now)!, /Bušilica/); assert.equal(moreAnswer('kome da se javim', v, now), 'Javi se: Ana.'); assert.match(moreAnswer('kad sam se cuo sa anom', v, now)!, /pre 15 dana/);
});
