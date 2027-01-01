import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { GROUPS, launcher } from './alati.ts';

const read = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8'), native = '../modules/telefon/android/src/main/';
test('prečice na ikoni: uvek upis i asistent, pa dva omiljena', () => {
  assert.deepEqual(launcher([]).map(q => q.id), ['dodaj', 'asistent', 'kupovina', 'fokus']); assert.deepEqual(launcher(['beba', 'fokus', 'voda']).map(q => q.id), ['dodaj', 'asistent', 'beba', 'fokus']);
  assert.deepEqual(launcher(['fokus']).map(q => q.id), ['dodaj', 'asistent', 'fokus', 'kupovina']);
});
test('zdravlje i dugovi se ne vide na ikoni', () => { for (const k of ['ciklus', 'merenja', 'lekovi', 'spremnost', 'dugovi', 'kredit'] as const) assert.ok(!launcher([k, 'beba']).some(q => q.id === k), k); });
test('svaka prečica ima gde da otvori', () => { const route = read('../App.tsx').match(/const route = .*/)![0]; for (const [k] of GROUPS.flatMap(g => g[1])) for (const q of launcher([k])) assert.ok(new RegExp(`[(|/]${q.id}[|)'?]`).test(route) || q.id === 'asistent', q.id); });
test('sličice i nazivi iz Kotlina postoje na svim jezicima', () => {
  const kt = read(`${native}java/rs/mrrobot/telefon/Precice.kt`), xml = read(`${native}AndroidManifest.xml`);
  for (const m of `${kt}${xml}`.matchAll(/(?:R\.drawable\.|@drawable\/)(precica_\w+|plocica_\w+)/g)) assert.ok(read(`${native}res/drawable/${m[1]}.xml`).includes('<vector'), m[1]);
  for (const l of ['', '-en', '-de', '-hu']) for (const k of ['nova_obaveza', 'dodaj_u_pregled']) assert.match(read(`${native}res/values${l}/precice.xml`), new RegExp(`name="${k}">[^<]+<`)); assert.ok(read('../modules/telefon/expo-module.config.json').includes('telefon.PreciceModule'));
});
