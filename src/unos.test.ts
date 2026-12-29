import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cleanBody, cleanText } from './unos.ts';

test('običan tekst ostaje isti', () => {
  for (const s of ['Čaj, đak i žaba šta ćeš', 'Обавезе за сутра', 'Größe, Übung', 'őrült űrhajó', "O'Hara & sinovi <b>10%</b>", 'Pošalji 5€ — hitno!', '👨‍👩‍👧 👍🏽 ❤️ 1️⃣ 🏳️‍🌈', "Robert'); DROP TABLE klijenti;--", 'e\u0301', 'مرحبا', '日本語'])
    assert.equal(cleanText(s), s);
});
test('nevidljivi i upravljački znakovi nestaju', () => {
  assert.equal(cleanText('a\u0000b\u0007c\u001bd\u007fe\u009ff'), 'abcdef');
  assert.equal(cleanText('ple\u200bva\u202eč\u2066\ufeff\u00ad!\u200d'), 'plevač!');
  assert.equal(cleanText('hi\u{E0069}\u{E0067}\u{E006E}'), 'hi', 'skrivena uputstva za AI');
  assert.equal(cleanText('x\ud800y\ue000z\uffffq'), 'xyzq'); assert.equal(cleanText(`Z${'\u0335\u0321'.repeat(30)}a`), 'Z\u0335\u0321a');
});
test('novi redovi samo u velikim poljima', () => {
  assert.equal(cleanText('a\r\nb\tc'), 'a b c'); assert.equal(cleanText('a\r\nb\tc', true), 'a\nb\tc');
  assert.equal(cleanBody({ ime: 'A\u0000na', broj: 3, prazno: null, pamti: ['x\u202ey'] }), '{"ime":"Ana","broj":3,"prazno":null,"pamti":["xy"]}');
});
