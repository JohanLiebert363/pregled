import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type Base, calmNow, type Item, merge, pending, print, pullFrom, weight, type Push, type Remote } from './sinhro.ts';

type T = Item & { title: string; date: string; done: boolean };
const t = (id: string, title: string, done = false): T => ({ id, title, date: '2026-12-30', done });
/** Mali server i dva telefona. */
function world() {
  const db = new Map<string, Remote>(); let tick = 0;
  const phone = () => { let list: T[] = [], base: Base = {}, since = 0; return {
    get list() { return list; }, set: (f: (l: T[]) => T[]) => { list = f(list); },
    sync() {
      const rows = [...db.values()].filter(r => +r.izmenjeno > since); for (const r of rows) since = Math.max(since, +r.izmenjeno);
      ({ list, base } = merge(list, base, 'obaveza', rows)); const p = pending(list, base, 'obaveza');
      p.rows.forEach((r: Push) => db.set(r.id, { ...r, podaci: JSON.parse(JSON.stringify(r.podaci)), izmenjeno: `${++tick}` })); base = p.base;
    } }; };
  return { db, a: phone(), b: phone() };
}
const titles = (l: T[]) => l.map(x => x.title).sort();
test('dva telefona se spoje i ostanu isti', () => {
  const { a, b } = world(); a.set(() => [t('1', 'Zubar')]); b.set(() => [t('2', 'Trening')]);
  a.sync(); b.sync(); a.sync(); assert.deepEqual(titles(a.list), ['Trening', 'Zubar']); assert.deepEqual(titles(b.list), titles(a.list));
  a.set(l => l.map(x => (x.id === '1' ? { ...x, done: true } : x))); a.sync(); b.sync(); assert.equal(b.list.find(x => x.id === '1')?.done, true);
  b.set(l => l.filter(x => x.id !== '2')); b.sync(); a.sync(); assert.deepEqual(titles(a.list), ['Zubar']);
  a.set(l => l.map(x => ({ ...x, every: [3], rep: { u: 'n', n: 2 }, skip: ['2027-01-13'] }))); a.sync(); b.sync(); assert.deepEqual((b.list[0] as any).rep, { u: 'n', n: 2 }); assert.deepEqual((b.list[0] as any).skip, ['2027-01-13']);
  const same = a.list; a.sync(); a.sync(); assert.equal(a.list, same); // bez promene se ništa ne crta ponovo
});
test('izmena na oba telefona: ništa se ne gubi iz spiska, a poslednji koji usklađuje pobeđuje', () => {
  const { a, b, db } = world(); a.set(() => [t('1', 'Zubar')]); a.sync(); b.sync();
  a.set(l => l.map(x => ({ ...x, title: 'Zubar A' }))); b.set(l => l.map(x => ({ ...x, title: 'Zubar B' }))); a.sync(); b.sync(); a.sync();
  assert.deepEqual([titles(a.list), titles(b.list)], [['Zubar B'], ['Zubar B']]);
  a.set(() => []); b.set(l => l.map(x => ({ ...x, title: 'Zubar C' }))); a.sync(); b.sync(); a.sync(); assert.deepEqual(titles(a.list), ['Zubar C']); assert.equal(db.get('1')?.obrisano, false);
});
test('neispravan red sa servera se ne upisuje', () => {
  const row = (podaci: object, id = '9', vrsta = 'obaveza'): Remote => ({ vrsta, id, podaci: podaci as Record<string, unknown>, obrisano: false, izmenjeno: '1' });
  const bad = [row({ title: 5, date: '2026-12-30', done: false }), row({ title: 'x', date: 'sutra', done: false }), row({ title: 'x', date: '2026-12-30', done: false }, '../x'), row({ title: 'x', date: '2026-12-30', done: false }, '9', 'navika'), row({ title: 'x', date: '2026-12-30', done: false, remind: 'a' })];
  assert.deepEqual(merge([], {}, 'obaveza', bad).list, []);
});
test('otisak ne zavisi od redosleda polja', () => { assert.equal(print({ a: 1, b: [1, { c: 2, d: undefined }] }), print({ b: [1, { c: 2 }], a: 1 })); assert.notEqual(print({ a: 1 }), print({ a: '1' })); });
test('prevelika stavka se ne pamti kao poslata, a ni ne briše sa servera', () => {
  const big = { id: '1', title: 'x', days: Array.from({ length: 700 }, () => '2026-12-30') };
  const fresh = pending([big], {}, 'navika'); assert.equal(fresh.rows.length, 0); assert.notEqual(fresh.base['1'], print(big));
  const grown = pending([big], { 1: 'staro' }, 'navika'); assert.deepEqual([grown.rows.length, grown.base['1']], [0, 'staro']);
  assert.equal(pending([{ id: '1', title: 'x' } as any], fresh.base, 'navika').rows.length, 1);
});
test('navika sa najviše dana i najdužim nazivom se šalje, i drugi telefon je primi', () => {
  const day = (i: number) => new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10);
  const h = { id: '1', title: 'Šetnja uz reku '.repeat(20).slice(0, 200), days: Array.from({ length: 400 }, (_, i) => day(i)), goal: 5 }, { rows } = pending([h], {}, 'navika');
  assert.equal(rows.length, 1);
  assert.deepEqual(merge([], {}, 'navika', [{ ...rows[0], izmenjeno: '1' }]).list, [h]);
});
test('veličina stavke se meri kao u bazi: slova po bajtovima, uz razmake', () => {
  // octet_length('{"a": "šđ", "b": [1, 2]}'::jsonb::text)
  assert.equal(weight({ a: 'šđ', b: [1, 2] }), new TextEncoder().encode('{"a": "šđ", "b": [1, 2]}').length);
  assert.equal(weight({ a: '😀' }), new TextEncoder().encode('{"a": "😀"}').length);
  assert.equal(pending([{ id: '1', title: 'š'.repeat(5000) } as any], {}, 'obaveza').rows.length, 0);
});
test('miran spisak se ne preuzima ponovo, a red koji kasni ipak stigne', () => {
  // Server: `t` je vreme upisa, a `seen` kad red postane vidljiv, jer upis ume da traje.
  const T0 = Date.parse('2026-12-31T10:00:00Z'), iso = (s: number) => new Date(T0 + s * 1000).toISOString(), db: { id: string; t: number; seen: number }[] = [];
  let since = '', calm = '', first: { since: string; at: number } | null = null; const have = new Set<string>();
  const poll = (s: number) => {
    const from = Date.parse(pullFrom(since, calm)), started = s * 1000, next = calmNow(since, calm, first, started);
    const got = db.filter(r => r.seen <= s && T0 + r.t * 1000 > from).sort((a, b) => a.t - b.t); got.forEach(r => have.add(r.id));
    const last = got.at(-1); if (last && (!since || T0 + last.t * 1000 > Date.parse(since))) since = iso(last.t); calm = next;
    if (first?.since !== since) first = { since, at: started }; return got.length;
  };
  for (let i = 0; i < 300; i++) db.push({ id: `p${i}`, t: 0, seen: 0 });
  db.push({ id: 'kasni', t: -30, seen: 70 }); // upisan pre ostalih, a vidljiv tek posle prvog i drugog čitanja
  assert.equal(poll(1), 300); assert.equal(poll(61), 300); assert.equal(poll(121), 301); assert.ok(have.has('kasni'));
  assert.equal(poll(181), 0); assert.equal(poll(241), 0); // ranije bi i ovo bilo po 301 red, svakog minuta
  db.push({ id: 'nov', t: 250, seen: 250 }, { id: 'nov-kasni', t: 249, seen: 310 }); assert.equal(poll(301), 1); assert.equal(poll(361), 2); assert.ok(have.has('nov-kasni'));
  assert.equal(poll(421), 2); assert.equal(poll(481), 0); assert.equal(have.size, db.length);
});
test('odakle se čita: bez sačuvanog vremena sve, i kad je mirno vreme ostalo od ranije', () => {
  assert.equal(pullFrom('', '2026-12-31T10:00:00Z'), '1970-01-01T00:00:00Z');
  assert.equal(pullFrom('2026-12-31T10:00:00.123456+00:00', '2026-12-31T10:00:00.123456+00:00'), '2026-12-31T10:00:00.123456+00:00'); // ni deo milisekunde se ne gubi
  assert.equal(pullFrom('2026-12-31T10:00:00Z', '2026-12-31T09:00:00Z'), '2026-12-31T09:58:00.000Z');
});
