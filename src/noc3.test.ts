// Alati na dohvat ruke: omiljeni, pretraga, „otvori …”, kartica „Čeka te” i podsetnik za „Poslednji put”.
import assert from 'node:assert/strict';
import test from 'node:test';
import { findTools, pin, pinned, toolCommand, TOOLS, waiting } from './alati.ts';
import { understand } from './assistant.ts';
import { setLang } from './i18n.ts';
import { NO_DECKS } from './kartice.ts';
import { NO_MENU } from './meni.ts';
import { plan } from './notify.ts';
import { NO_THINGS } from './poslednji.ts';
import { NO_FASTS } from './post.ts';
import { search } from './trazi.ts';
import type { Settings } from './store.ts';

const now = new Date('2027-01-04T11:20:00'), at = (t: string) => understand(t, now, '2027-01-04');
test('omiljeni: najviše šest, drugi dodir sklanja, nepoznati se preskaču', () => {
  let l: any[] = []; for (const t of TOOLS.slice(0, 8)) l = pin(l, t[0]); assert.equal(l.length, 6); assert.equal(pin(l, l[0]).length, 5);
  assert.deepEqual(pinned(['voda', 'nema' as any, 'post']).map(t => t[0]), ['voda', 'post']); assert.equal(new Set(TOOLS.map(t => t[0])).size, TOOLS.length);
});
test('pretraga alata po nazivu, opisu i drugim rečima', () => {
  const ids = (q: string) => findTools(q).map(t => t[0]);
  assert.equal(ids('trcanje')[0], 'trka'); assert.ok(ids('kafa').includes('kofein')); assert.ok(ids('zubar').includes('poslednji')); assert.deepEqual(ids('xyzq'), []); assert.deepEqual(ids('  '), []);
});
test('„otvori …” na svim jezicima, a ostale komande rade kao pre', () => {
  const win = (t: string) => { const a = at(t); return a?.id === 'alat' ? a.win : a?.id; };
  try {
    for (const [t, w] of [['Otvori smene', 'smene'], ['otvori raspored časova', 'casovi'], ['pokreni post', 'post'], ['otvori mi dugove', 'dugovi'], ['otvori troškove', 'troskovi'], ['Otvori kupovinu', 'kupovina'], ['otvori trening', 'trening'], ['Hrana', 'hrana'], ['otvori recepte', 'meni'], ['otvori poštu', 'otvori'], ['otvori jutjub', 'otvori'], ['raspored', 'obaveze'], ['kupi hleb', 'kupi'], ['zubar u petak u 10', 'zapisi'], ['popij vodu u 15h', 'zapisi']]) assert.equal(win(t), w, t);
    setLang('en'); assert.equal(win('open shifts'), 'smene'); assert.equal(win('Open flashcards'), 'kartice');
    setLang('de'); assert.equal(win('öffne Wasser'), 'voda');
    setLang('sr-Cyrl'); assert.equal(win('Отвори смене'), 'smene');
  } finally { setLang('sr'); }
  assert.equal(toolCommand('otvori'), null); assert.equal(toolCommand('otvori nešto čudno'), null);
});
test('pretraga svega nalazi i recepte, kartice, dugove i alate', () => {
  const p = { tasks: [], events: [], notes: [], dates: [], shop: [], bills: [], spends: [], habits: [], journal: {}, menu: { recipes: [{ id: '1', name: 'Pita', items: ['4 jabuke'] }], plan: {} }, decks: { decks: [{ id: 'd', name: 'Engleski', cards: [{ id: 'c', q: 'apple', a: 'jabuka', box: 0, due: '2027-01-04' }] }], days: {} }, debts: { list: [{ id: 'x', who: 'Marko', n: 500, cur: 'RSD' as const, what: 'ručak', d: '2027-01-02' }] }, things: { list: [{ id: 'z', title: 'Zubar', every: 180, log: ['2026-12-01'] }] } };
  const kinds = (q: string) => search(p, q).map(g => g.kind); assert.deepEqual(kinds('jabuk'), ['recept', 'kartica']); assert.deepEqual(kinds('marko'), ['dug']); assert.ok(kinds('zubar').includes('poslednji')); assert.deepEqual(kinds('matrica'), ['alat']);
});
test('čeka te: post, jelo, ono što kasni i kartice', () => {
  const none = { decks: NO_DECKS, things: NO_THINGS, fasts: NO_FASTS, menu: NO_MENU }; assert.deepEqual(waiting(none, now), []);
  const l = waiting({ decks: { decks: [{ id: 'a', name: 'Nemački', cards: [{ id: '1', q: 'Haus', a: 'kuća', box: 0, due: '2027-01-04' }, { id: '2', q: 'Hund', a: 'pas', box: 2, due: '2027-01-09' }] }], days: {} }, things: { list: [{ id: 'f', title: 'Filter', every: 90, log: ['2026-09-28'] }, { id: 'z', title: 'Zubar', every: 180, log: ['2026-12-01'] }] }, fasts: { ...NO_FASTS, now: { from: now.getTime() - 5.2 * 3600e3, goal: 14 } }, menu: { recipes: [{ id: '1', name: 'Palačinke', items: [] }], plan: { '2027-01-04': ['1'] } } }, now);
  assert.deepEqual(l.map(w => [w.win, w.title, w.sub]), [['post', 'Post traje 5:12', 'Cilj je 14 h'], ['meni', 'Palačinke', 'Danas na meniju'], ['poslednji', 'Filter', 'Kasni 8 dana'], ['kartice', '1 kartica', 'Za ponavljanje danas']]);
});
test('podsetnik stiže na dan kad je opet vreme i može da se isključi', () => {
  const S = { on: {}, times: {}, cards: {}, tell: {} } as unknown as Settings, things = { list: [{ id: 'p', title: 'Posteljina', every: 14, log: ['2026-12-23'] }, { id: 'x', title: 'Bez roka', every: 0, log: ['2026-12-23'] }, { id: 'n', title: 'Nikad', every: 7, log: [] }] };
  const go = (s: Settings) => plan(s, null, [], [], now, [], [], undefined, { things }); const [p, ...rest] = go(S);
  assert.equal(rest.length, 0); assert.equal(p.at, new Date('2027-01-06T10:00:00').getTime()); assert.equal(p.body, 'Prošlo je 14 dana od poslednjeg puta.'); assert.equal(p.url, 'pregled://poslednji');
  assert.deepEqual(go({ ...S, tell: { poslednji: false } } as unknown as Settings), []);
});
