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
  for (const p of ['src/account.ts', 'src/server.ts', 'supabase/functions/ai/index.ts', 'supabase/functions/ai/kompanije.ts', 'supabase/functions/vreme/index.ts', 'supabase/functions/nalog/index.ts']) assert.doesNotMatch(file(p), /sb_secret_|service_role['"]?\s*[:=]\s*['"]ey|AIza[\w-]{30}|sk-ant-|sk-or-/, p);
});
test('kad jedna kompanija za AI ne radi ili kasni, odgovori sledeća', async () => {
  const { chain, plan, Down, micro, ORDER, pause } = await import('../supabase/functions/ai/lanac.ts');
  const step = (name: 'claude' | 'gemini' | 'mistral', wait = 20) => ({ name, wait });
  const run = async (say: Record<string, number | string>) => {
    const asked: string[] = [], slow: string[] = [], failed: string[] = []; let stopped = 0;
    const { got, by } = await chain([step('claude'), step('gemini'), step('mistral')], ({ name }, off) => new Promise<string>((ok, no) => {
      asked.push(name); off.addEventListener('abort', () => { stopped++; });
      const v = say[name] ?? 1; if (typeof v === 'string') return no(new Down(name, +v)); setTimeout(() => ok(name), v);
    }), { slow: n => slow.push(n), failed: n => failed.push(n) }, 5);
    assert.equal(got, by); return { by, asked: asked.join(), slow: slow.join(), failed: failed.join(), stopped };
  };
  assert.deepEqual(await run({}), { by: 'claude', asked: 'claude', slow: '', failed: '', stopped: 0 });
  assert.deepEqual(await run({ claude: '429' }), { by: 'gemini', asked: 'claude,gemini', slow: '', failed: 'claude', stopped: 1 });
  assert.deepEqual(await run({ claude: '503', gemini: '429' }), { by: 'mistral', asked: 'claude,gemini,mistral', slow: '', failed: 'claude,gemini', stopped: 2 });
  assert.deepEqual(await run({ claude: 500 }), { by: 'gemini', asked: 'claude,gemini', slow: 'claude', failed: '', stopped: 1 });
  assert.equal((await run({ claude: 40, gemini: 500 })).by, 'claude');
  assert.equal((await run({ claude: 60, gemini: '503', mistral: '503' })).by, 'claude');
  await assert.rejects(run({ claude: '503', gemini: '500', mistral: '529' }), /mistral 529/);
  const now = Date.now(), names = (...a: Parameters<typeof plan>) => plan(...a).map(s => s.name).join();
  assert.equal(names(['claude', 'gemini-jaci', 'gemini', 'mistral'], false, {}, now), 'claude,gemini,mistral'); // jači model samo uz plan koji se plaća
  assert.equal(names(['claude', 'gemini', 'mistral'], true, { claude: new Date(now + 1e4).toISOString(), gemini: new Date(now - 1e4).toISOString() }, now), 'gemini,mistral,claude');
  assert.ok(!ORDER.free.includes('claude') && ORDER.free[0] === 'openrouter' && ORDER.paid[0] === 'claude');
  assert.equal(names(['gemini'], false, {}, now), 'gemini,gemini,gemini'); assert.equal(names([], false, {}, now), '');
  assert.equal(micro('claude', { in: 2000, out: 500 }), 450); assert.equal(pause(400), 0); assert.ok(pause(401) > pause(429) && pause(429) > pause(500));
});
test('odgovor AI-ja stiže deo po deo', async () => {
  const { sse } = await import('../supabase/functions/ai/tok.ts'), { sayLive } = await import('./predlozi.ts');
  const raw = new TextEncoder().encode('event: x\r\ndata: {"t":"Čaša "}\r\n\r\n: komentar\ndata: {"t":"je puna."}\n\ndata: [DONE]\n\ndata: {"kraj":1}');
  const got: unknown[] = []; for await (const v of sse(new ReadableStream<Uint8Array>({ start(c) { for (let i = 0; i < raw.length; i += 7) c.enqueue(raw.slice(i, i + 7)); c.close(); } }))) got.push(v);
  assert.deepEqual(got, [{ t: 'Čaša ' }, { t: 'je puna.' }, { kraj: 1 }]);
  assert.equal(sayLive('Sutra je oblačno.\nKOM'), 'Sutra je oblačno.'); assert.equal(sayLive('Prvo.\nKOMANDA: Probudi me\nDrugo.'), 'Prvo.\nDrugo.'); assert.equal(sayLive('Kad stigneš'), 'Kad stigneš');
});
test('prognoza sa servera važi za ceo kraj, a loše mesto se odbija', async () => {
  const { plain, shown, spot } = await import('../supabase/functions/vreme/upit.ts');
  assert.equal(spot('44.8125', '20.4612')?.key, '44.8,20.5'); assert.equal(spot('-0.04', '0')?.key, '0.0,0.0');
  for (const [a, b] of [['91', '1'], ['1', '181'], ['', '1'], [null, '1'], ['1;', '1'], ['NaN', '1'], ['1e1', '1']]) assert.equal(spot(a, b), null, `${a}`);
  assert.equal(plain(' Đurđevac  Štrpce!'), 'djurdjevac strpce'); assert.equal(plain('Београд'), 'београд');
  assert.deepEqual([shown('Bec', 'beč'), shown('Bec', 'bec'), shown('Niš', 'nis'), shown('Beograd', 'beog'), shown('Frankfurt am Main', 'frankfurt')], ['Beč', 'Bec', 'Niš', 'Beograd', 'Frankfurt am Main']);
});
