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
test('odgovor AI-ja stiže deo po deo', async () => {
  const { geminiText } = await import('../supabase/functions/ai/pitanje.ts'), { sayLive } = await import('./predlozi.ts');
  const part = (text: string, thought = false) => `data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text, thought }] } }] })}\r\n\r\n`;
  const raw = new TextEncoder().encode(part('razmišljam', true) + part('Čaša ') + part('je puna.') + 'data: {"usageMetadata":{}}');
  const body = (bytes: Uint8Array) => new ReadableStream<Uint8Array>({ start(c) { for (let i = 0; i < bytes.length; i += 7) c.enqueue(bytes.slice(i, i + 7)); c.close(); } });
  const got: string[] = []; for await (const t of geminiText(body(raw))) got.push(t);
  assert.deepEqual(got, ['Čaša ', 'je puna.']);
  await assert.rejects(async () => { for await (const _ of geminiText(body(new TextEncoder().encode('data: {"error":{"code":503}}\n')))); }, / 503$/);
  assert.equal(sayLive('Sutra je oblačno.\nKOM'), 'Sutra je oblačno.'); assert.equal(sayLive('Prvo.\nKOMANDA: Probudi me\nDrugo.'), 'Prvo.\nDrugo.'); assert.equal(sayLive('Kad stigneš'), 'Kad stigneš');
});
