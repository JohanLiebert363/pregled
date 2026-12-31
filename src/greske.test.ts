import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type Dojava, frames, MOST, queue, report, scrub } from './greske.ts';
import { clean, mark } from '../supabase/functions/greske/provera.ts';

const u = { verzija: '2.20.0', sistem: 'android 16', telefon: 'SM-S921B' }, at = Date.UTC(2026, 11, 31, 12);
const crash = (m: string, stack?: string) => { const e = new TypeError(m); e.stack = stack ?? `TypeError: ${m}\n    at render (address at index.android.bundle:1:1034567)\n    at anonymous (address at index.android.bundle:1:22)`; return e; };
test('prijava greške ne nosi ono što je korisnik upisao', () => {
  assert.equal(scrub("TypeError: Cannot read property 'title' of undefined"), 'TypeError: Cannot read property ‹title› of undefined');
  const secret = ['Zubar kod Ane', 'ana@example.com', 'https://primer.rs/x?t=tajna', '+381 64 123 4567', '160-0000000012345-67', 'Žak O\'Brajan'];
  for (const s of secret) for (const m of [`Loše: "${s}"`, `Loše: \`${s}\``, `Loše: „${s}”`, `Loše: "${s}`]) assert.equal(scrub(m), 'Loše: [tekst]', m);
  assert.equal(scrub("Loše: 'Zubar kod Ane' nije datum"), 'Loše: [tekst] nije datum'); assert.equal(scrub("Loše: 'Žak O'Brajan' nije datum"), 'Loše: [tekst] nije datum');
  assert.equal(scrub('Ne ide ana@example.com na https://primer.rs/x?t=tajna, zovi 064 123 4567 ili 381641234567'), 'Ne ide [mejl] na [adresa] zovi [broj] ili [broj]');
  assert.equal(scrub("Can't find variable: foo\ndrugi red"), "Can't find variable: foo"); assert.equal(scrub('x '.repeat(400)).length, MOST.poruka);
});
test('trag čuva samo mesta u kodu', () => {
  const d = report(crash('Loše: "Zubar kod Ane"\n    kod Ane u 5'), 'rusenje', u, at, '\n    at Brief (address at index.android.bundle:1:99)\n    at View\n    at Home (/home/neko/pregled/App.tsx:12:3)');
  assert.equal(d.poruka, 'TypeError: Loše: [tekst]'); assert.equal(d.trag, 'render index.android.bundle:1:1034567\nanonymous index.android.bundle:1:22');
  assert.equal(d.deo, 'Brief index.android.bundle:1:99\nView\nHome App.tsx:12:3'); assert.doesNotMatch(JSON.stringify(d), /Ane|neko/);
  assert.ok(frames('    at a (b.js:1:2)\n'.repeat(500), MOST.trag).length <= MOST.trag); assert.equal(frames(null, 100), '');
  assert.equal(report('tekst', 'rusenje', u, at).poruka, 'Error: tekst'); assert.equal(report({ a: 1 }, 'ekran', u, at).poruka, 'Error: nepoznato');
});
test('ista greška se prijavljuje jednom dnevno, a čeka ih najviše pet', () => {
  const d = (m: string, t = at): Dojava => report(crash(m), 'rusenje', u, t);
  assert.equal(queue([d('a')], d('a', at + 1e3), at).length, 1); assert.equal(queue([d('a')], d('a', at + 864e5), at).length, 2);
  let l: Dojava[] = []; for (const m of 'abcdefg') l = queue(l, d(m), at); assert.deepEqual(l.map(q => q.poruka.slice(-1)).join(''), 'cdefg');
  assert.deepEqual(queue(l, null, at + 15 * 864e5), []); assert.deepEqual(queue({} as Dojava[], null, at), []);
});
test('server prima baš ono što aplikacija šalje, a ostalo odbija', async () => {
  const good = report(crash("Cannot read property 'title' of undefined"), 'ekran', u, at, '\n    at Brief (address at index.android.bundle:1:99)'), one = (p: object) => clean({ greske: [{ ...good, ...p }] });
  assert.equal(clean({ greske: [good] })?.length, 1); assert.deepEqual(Object.keys(one({ mejl: 'a@b.rs' })![0]).sort(), ['deo', 'poruka', 'sistem', 'telefon', 'trag', 'verzija', 'vrsta']);
  for (const p of [{ poruka: '' }, { poruka: 'x'.repeat(301) }, { vrsta: 'x' }, { verzija: 'x' }, { trag: 'slobodan tekst: kupi hleb!' }, { telefon: 5 }, { sistem: 'a\u0000' }]) assert.equal(one(p), null, JSON.stringify(p));
  for (const b of [null, {}, { greske: [] }, { greske: Array(6).fill(good) }, { greske: [null] }, []]) assert.equal(clean(b), null);
  const a = clean({ greske: [good] })![0]; assert.match(await mark(a), /^[0-9a-f]{24}$/); assert.equal(await mark(a), await mark({ ...a, telefon: 'drugi', verzija: '9.9.9' })); assert.notEqual(await mark(a), await mark({ ...a, poruka: 'b' }));
});
