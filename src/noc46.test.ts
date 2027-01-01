import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TOOLS } from './alati.ts';
import { tr, setLang } from './i18n.ts';
import { ARRIVED, fresh, LATEST, NEWS, newsWait, newTools } from './novosti.ts';

test('novine nestaju kad se pročitaju, a nove se vide samo one', () => {
  assert.equal(newsWait(0)[0].win, 'novo'); assert.deepEqual(newsWait(LATEST), []); assert.ok(fresh(LATEST - 1) < 6 && fresh(LATEST - 1) > 0); assert.ok(fresh() > 60);
});
test('svaki novi alat postoji i pomenut je jednom', () => {
  const l = ARRIVED.flatMap(q => q[1]); assert.equal(new Set(l).size, l.length); assert.equal(newTools().length, l.length); assert.ok(TOOLS.some(t => t[0] === 'novo'));
  assert.deepEqual(ARRIVED.map(q => q[0]), [...ARRIVED.map(q => q[0])].sort((a, b) => b - a)); assert.deepEqual(NEWS.map(q => q.n), [...NEWS.map(q => q.n)].sort((a, b) => b - a));
});
test('sve novine su prevedene', () => { for (const l of ['en', 'de', 'hu'] as const) { setLang(l); for (const q of NEWS) for (const t of [q.title, q.text]) assert.notEqual(tr(t), t, `${l}: ${t}`); } setLang('sr'); });
