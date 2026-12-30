import assert from 'node:assert/strict';
import test from 'node:test';
import { codeOf, hasDiscount, inviteLink, readInvites } from './pozivi.ts';

test('pozivnica: kod iz linka stigne nazad iz Google Play-a', () => {
  const link = new URL(inviteLink('ABCD2345')); assert.equal(link.searchParams.get('id'), 'rs.mrrobot.pregled'); assert.equal(codeOf(link.searchParams.get('referrer')), 'ABCD2345');
  assert.equal(codeOf('utm_source=x&poziv=ABCD2345&y=1'), 'ABCD2345'); assert.equal(codeOf('poziv%3DABCD2345'), 'ABCD2345');
  for (const none of [null, '', 'utm_source=google-play&utm_medium=organic', 'poziv=ABC', 'poziv=ABCD23456', 'poziv=ABCD0O1I', 'nepoziv=ABCD2345']) assert.equal(codeOf(none), null, `${none}`);
});
test('pozivnica: stanje sa servera', () => {
  const raw = { kod: 'ABCD2345', treba: 3, priznato: 5, ceka: 1, osvojeno: true, iskorisceno: false }, i = readInvites(raw);
  assert.deepEqual(i, { code: 'ABCD2345', need: 3, done: 3, waiting: 1, won: true, used: false }); assert.equal(hasDiscount(i), true);
  assert.equal(hasDiscount(readInvites({ ...raw, iskorisceno: true })), false); assert.equal(hasDiscount(readInvites({ ...raw, osvojeno: false })), false); assert.equal(hasDiscount(null), false);
  for (const bad of [null, {}, [], 'x', { ...raw, kod: 'a&b' }, { ...raw, treba: 0 }]) assert.equal(readInvites(bad), null);
});
