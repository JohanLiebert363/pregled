import assert from 'node:assert/strict';
import { test } from 'node:test';
import { makeQueue } from './red.ts';

test('drugi prozor čeka dok se prvi ne zatvori', () => {
  const q = makeQueue(), a = {}, b = {}, c = {}, log: string[] = [];
  q.ask(a, () => log.push('a')); q.ask(b, () => log.push('b')); q.ask(c, () => log.push('c'));
  assert.deepEqual(log, ['a']);
  q.free(a); assert.deepEqual(log, ['a', 'b']);
  q.free(a); assert.deepEqual(log, ['a', 'b']); // drugo javljanje istog prozora ne pušta sledećeg
  q.free(b); assert.deepEqual(log, ['a', 'b', 'c']);
});
test('prozor koji odustane se ne otvara, a isti prozor sme ponovo', () => {
  const q = makeQueue(), a = {}, b = {}, log: string[] = [];
  q.ask(a, () => log.push('a')); q.ask(b, () => log.push('b')); q.free(b); q.free(a);
  assert.deepEqual(log, ['a']);
  q.ask(b, () => log.push('b')); q.ask(b, () => log.push('b2')); assert.deepEqual(log, ['a', 'b', 'b2']);
});
