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
test('rezervni AI se pita samo kad bolji kasni ili ne uspe', async () => {
  const { first } = await import('../supabase/functions/ai/pitanje.ts'), after = <T,>(ms: number, v: T) => new Promise<T>(r => { setTimeout(() => r(v), ms); });
  let spare = 0; const other = (ms: number, v = 'rezerva') => () => { spare++; return after(ms, v); };
  assert.equal(await first<string>(after(5, 'bolji'), other(1), 50), 'bolji'); assert.equal(spare, 0);
  assert.equal(await first<string>(after(200, 'bolji'), other(5), 20), 'rezerva');
  assert.equal(await first<string>(after(40, 'bolji'), other(200), 20), 'bolji');
  assert.equal(await first<string>(after(1, null), other(1), 50), 'rezerva');
  assert.equal(await first<string>(after(40, null), other(60), 20), 'rezerva');
  assert.equal(await first<string>(after(60, 'bolji'), () => Promise.reject(new Error('503')), 20), 'bolji');
  await assert.rejects(first<string>(after(40, null), () => Promise.reject(new Error('503')), 20), /503/);
});
