import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { understand } from './assistant.ts';
import { dayKey } from './brief.ts';
import { toRemember } from './etcode/core/personal.ts';
import { type Lang, setLang, tr } from './i18n.ts';
import { joinParts, splitParts } from './parts.ts';
import { readPicks, splitCommands } from './predlozi.ts';

afterEach(() => setLang('sr'));
const now = new Date(2026, 11, 28, 10, 0);
test('radnje iz primera za AI razumemo na svim jezicima', () => {
  for (const l of ['sr', 'sr-Cyrl', 'en', 'de', 'hu'] as Lang[]) {
    setLang(l);
    for (const [k, id] of [['Dodaj sutra u 18h trening', 'zapisi'], ['Probudi me sutra u 7', 'alarm'], ['Dodaj mleko i hleb na spisak', 'kupi']]) {
      const c = tr(k), r = splitCommands(`Evo.\nKOMANDA: ${c}`, now);
      assert.deepEqual([r.say, r.commands, understand(c, now, dayKey(now))?.id], ['Evo.', [c], id], `${l}: ${c}`);
    }
  }
});
test('AI ne može da predloži otvaranje aplikacija ni nepoznatu radnju', () => {
  assert.deepEqual(splitCommands('Dobro.\nKOMANDA: otvori youtube\n**KOMANDA:** nešto deseto\n- KOMANDA: "probudi me sutra u 7"', now).commands, ['probudi me sutra u 7']);
  assert.equal(splitCommands('KOMANDA: probudi me sutra u 7\nKOMANDA: probudi me sutra u 8\nKOMANDA: probudi me sutra u 9', now).commands.length, 2);
});
test('izabrane vesti', () => {
  assert.deepEqual(readPicks('Evo izbora\n2: jer treniraš\n**1.** blizu tebe\n9: ne postoji\n2: opet', 3), [{ i: 1, why: 'jer treniraš' }, { i: 0, why: 'blizu tebe' }]);
});
test('pamćenje na svim jezicima', () => {
  for (const [s, r] of [['Zapamti da treniram utorkom', 'treniram utorkom'], ['Remember that I run', 'I run'], ['Merk dir, dass ich laufe', 'ich laufe'], ['Jegyezd meg, hogy futok', 'futok']]) assert.equal(toRemember(s), r);
  assert.equal(understand('Zapamti da treniram utorkom', now, dayKey(now)), null);
});
test('prijava se čuva u delovima, a nepotpun upis se ne čita', async () => {
  const s = 'ž🙂a'.repeat(1500), { head, parts } = splitParts(s);
  assert.ok(parts.length > 1); assert.equal(await joinParts(head, async i => parts[i]), s);
  assert.equal(await joinParts(head, async i => (i ? parts[i] : null)), null); assert.equal(await joinParts(null, async () => ''), null);
});
