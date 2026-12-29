import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { markdown, POLICY } from './privatnost.ts';

const file = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
test('politika na GitHub-u je ista kao u aplikaciji, a oba jezika imaju iste delove', () => {
  assert.equal(file('docs/PRIVACY.md'), markdown(), 'pokreni npm run privatnost');
  assert.deepEqual(POLICY.sr.map(q => q.p.length), POLICY.en.map(q => q.p.length));
});
test('podaci ne odlaze u rezervnu kopiju telefona, a tajni ključevi nisu u kodu', () => {
  assert.equal(JSON.parse(file('app.json')).expo.android.allowBackup, false);
  for (const p of ['src/account.ts', 'supabase/functions/ai/index.ts', 'supabase/functions/nalog/index.ts']) assert.doesNotMatch(file(p), /sb_secret_|service_role['"]?\s*[:=]\s*['"]ey|AIza[\w-]{30}|sk-ant-/, p);
});
