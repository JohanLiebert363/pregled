import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { changed, marksOf, READ, type TableName } from './posaoOtisak.ts';

const names = Object.keys(READ) as TableName[], server = Object.fromEntries(names.map(t => [t, '2 100']));
test('Posao: preuzima se samo tabela koja se promenila', () => {
  const old = marksOf(server); assert.deepEqual(names.filter(t => changed(t, old, marksOf(server))), []);
  assert.deepEqual(names.filter(t => changed(t, old, marksOf({ ...server, upiti: '3 150' }))), ['upiti']);
  assert.deepEqual(names.filter(t => changed(t, {}, marksOf(server))), names);
});
test('Posao: bez otiska sa servera ili sa drugim kolonama čita se sve', () => {
  for (const none of [null, undefined, 'x', {}, { upiti: 5 }]) assert.deepEqual(names.filter(t => changed(t, marksOf(server), marksOf(none))), names);
  const old = { ...marksOf(server), firme: 'select=id|2 100' }; assert.deepEqual(names.filter(t => changed(t, old, marksOf(server))), ['firme']);
});
test('Posao: server daje otisak za svaku tabelu koja se čita', () => {
  const sql = readFileSync('supabase/migrations/20261231200000_manje_upita.sql', 'utf8'); for (const t of names) assert.match(sql, new RegExp(`'${t}', \\(select .* from public\\.${t}\\)`));
});
