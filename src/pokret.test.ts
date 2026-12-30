import assert from 'node:assert/strict';
import test from 'node:test';
import { merge, type Red } from './redovi.ts';

const of = (...k: string[]) => k.map(key => ({ key, el: key }));
const say = (l: Red<string>[]) => l.map(r => (r.gone ? '-' : r.fresh ? '+' : '') + r.key).join(' ');

test('prvi put se redovi samo pojave, a kasnije se novi otvori', () => {
  const a = merge(null, of('a', 'b'));
  assert.equal(say(a), 'a b');
  assert.equal(say(merge(a, of('a', 'x', 'b'))), 'a +x b');
});
test('obrisan red ostaje na svom mestu dok se ne skupi', () => {
  const a = merge(null, of('a', 'b', 'c', 'd'));
  assert.equal(say(merge(a, of('a', 'd'))), 'a -b -c d');
  assert.equal(say(merge(a, of('b', 'c', 'd'))), '-a b c d');
  assert.equal(say(merge(a, of('c', 'a'))), 'c -d a -b'); // i kad se redosled promeni
  assert.equal(say(merge(merge(a, of('a', 'd')), of('a', 'b', 'd'))), 'a b -c d'); // vraćen pre kraja
  assert.equal(say(merge(a, [])), '-a -b -c -d');
});
