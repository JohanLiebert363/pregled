import assert from 'node:assert/strict';
import test from 'node:test';
import { type Known, type Mine, readKnown, subCache } from './pretplata.ts';

const T = Date.parse('2026-12-31T12:00:00Z'), H = 3600e3, iso = (h: number) => new Date(T + h * H).toISOString();
const pro: Known = { rows: [{ plan: 'pro', do_kada: iso(48), play: true }], sub: { plan: 'pro', stanje: 'aktivna', istice: iso(24 * 20), obnavlja: true } };
const free: Known = { rows: [], sub: null }, business: Known = { rows: [{ plan: 'business', do_kada: null, play: false }], sub: null };
const setup = (disk: Record<string, string> = {}) => {
  const seen: [string, Mine][] = [], t = { now: T, writes: 0 };
  const cache = subCache({ get: async k => disk[k] ?? null, set: async (k, v) => { t.writes++; disk[k] = v; } }, (u, m) => { seen.push([u, m]); }, () => t.now);
  return { cache, disk, seen, t, last: () => seen.at(-1)?.[1].plan };
};
const later = <V,>() => { let ok!: (v: V) => void, no!: (e: Error) => void; const p = new Promise<V>((a, b) => { ok = a; no = b; }); return { p, ok, no }; };

test('pretplata: sačuvano se čita, i stari oblik, a pokvareno je Free', async () => {
  assert.deepEqual(readKnown(JSON.stringify(pro)), pro);
  assert.deepEqual(readKnown(JSON.stringify(pro.rows)), { rows: pro.rows, sub: null });
  for (const bad of [null, '', '{', 'null', '5', '{"rows":1}']) assert.deepEqual(readKnown(bad), free);
  const { cache } = setup({ 'plan.a': JSON.stringify(pro) }), m = await cache.open('a');
  assert.deepEqual([m.plan, m.paid, m.sub?.stanje], ['pro', true, 'aktivna']);
});
test('pretplata: zapamćen plan ističe i bez interneta', async () => {
  const s = setup({ 'plan.a': JSON.stringify(pro) }); assert.equal((await s.cache.open('a')).plan, 'pro');
  await assert.rejects(s.cache.ask('a', async () => { throw new TypeError('mreža'); }, false)); assert.equal((await s.cache.open('a')).plan, 'pro');
  s.t.now += 49 * H; s.cache.again(); assert.equal(s.last(), 'free');
});
test('pretplata: promena na serveru menja prikaz i zapamćeno, a isto se ne upisuje ponovo', async () => {
  const s = setup({ 'plan.a': JSON.stringify(pro) });
  await s.cache.ask('a', async () => pro, false); assert.equal(s.t.writes, 0);
  s.t.now += 60e3; await s.cache.ask('a', async () => business, false); assert.equal(s.last(), 'business'); assert.deepEqual(readKnown(s.disk['plan.a']), business);
  s.t.now += 60e3; await s.cache.ask('a', async () => free, false); assert.equal(s.last(), 'free'); assert.equal(s.t.writes, 2);
  s.t.now += 60e3; await s.cache.ask('a', async () => null, false); assert.equal(s.last(), 'free'); // server nije odgovorio kako treba
});
test('pretplata: više poziva odjednom je jedan upit, a posle promene se pita uvek', async () => {
  const s = setup(); let n = 0; const load = async () => { n++; return pro; };
  await Promise.all([s.cache.ask('a', load, false), s.cache.ask('a', load, false), s.cache.ask('a', load, false)]); assert.equal(n, 1);
  await s.cache.ask('a', load, false); assert.equal(n, 1);
  await s.cache.ask('a', load, true); assert.equal(n, 2);
  s.t.now += 31e3; await s.cache.ask('a', load, false); assert.equal(n, 3);
});
test('pretplata: stari odgovor koji zakasni ne vraća stari plan', async () => {
  const s = setup(), slow = later<Known>(); const first = s.cache.ask('a', () => slow.p, false); await new Promise(r => setTimeout(r));
  await s.cache.ask('a', async () => business, true); slow.ok(free); await first;
  assert.equal(s.last(), 'business'); assert.deepEqual(readKnown(s.disk['plan.a']), business);
});
test('pretplata: plan jednog naloga ne pređe na drugi', async () => {
  const s = setup({ 'plan.b': JSON.stringify(free) }), slow = later<Known>(); const first = s.cache.ask('a', () => slow.p, false); await new Promise(r => setTimeout(r));
  assert.equal((await s.cache.open('b')).plan, 'free'); slow.ok(pro); await first;
  assert.equal(s.seen.length, 0); assert.equal((await s.cache.open('b')).plan, 'free'); assert.equal(s.disk['plan.a'], undefined);
});
