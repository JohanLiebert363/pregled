import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { markdown, POLICY } from './privatnost.ts';
import { OWNER, terms, TERMS, TERMS_READY } from './uslovi.ts';

const file = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
test('politika na GitHub-u je ista kao u aplikaciji, a oba jezika imaju iste delove', () => {
  assert.equal(file('docs/PRIVACY.md'), markdown(), 'pokreni npm run privatnost');
  assert.deepEqual(POLICY.sr.map(q => q.p.length), POLICY.en.map(q => q.p.length));
  assert.equal(file('docs/TERMS.md'), terms(), 'pokreni npm run privatnost');
  assert.deepEqual(TERMS.sr.map(q => q.p.length), TERMS.en.map(q => q.p.length));
  assert.equal(TERMS_READY, !!(OWNER.name && OWNER.address)); assert.equal(/nacrt/.test(terms()), !TERMS_READY); // nacrt se ne prikazuje u aplikaciji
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
  assert.ok(!ORDER.free.includes('claude') && ORDER.paid[0] === 'claude');
  assert.equal(names(['gemini'], false, {}, now), 'gemini,gemini,gemini'); assert.equal(names([], false, {}, now), '');
  assert.equal(micro('claude', { in: 2000, out: 500 }), 450); assert.equal(pause(400), 0); assert.ok(pause(401) > pause(429) && pause(429) > pause(500));
});
test('pitanja se dele među besplatnim modelima, a plaćeni ostaju na svom mestu', async () => {
  const { FREE, fits, isFree, micro, ORDER, pause, plan, spread } = await import('../supabase/functions/ai/lanac.ts');
  const pool = ORDER.free.filter(isFree), rest = ORDER.free.filter(n => !isFree(n)), first: Record<string, number> = {};
  let seed = 7; const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 6200; i++) {
    const got = spread(ORDER.free, random);
    if (!i) { assert.deepEqual([...got].sort(), [...ORDER.free].sort()); assert.deepEqual(got.slice(pool.length), rest); }
    first[got[0]] = (first[got[0]] ?? 0) + 1;
  }
  const all = pool.reduce((n, k) => n + FREE[k].day, 0);
  for (const n of pool) assert.ok(Math.abs(first[n] / 6200 - FREE[n].day / all) < 0.03, `${n} ${first[n]}`);
  assert.deepEqual(spread(['claude', 'gemini'], random), ['claude', 'gemini']);
  assert.ok(ORDER.paid.findIndex(isFree) > ORDER.paid.indexOf('openrouter')); // Pro i Business besplatne dobijaju tek na kraju
  assert.deepEqual([fits('groq-oss', 5000, false), fits('groq-oss', 5001, false), fits('cf-gemma', 100, true), fits('gemini', 90_000, true)], [true, false, false, true]);
  assert.equal(micro('groq-oss', { in: 5000, out: 2000 }), 0); assert.deepEqual([pause(429, 3600), pause(429, 2), pause(429), pause(404), pause(503, 900)], [3600, 30, 60, 600, 30]);
  const off = Object.fromEntries(pool.map(n => [n, new Date(Date.now() + 1e4).toISOString()]));
  assert.equal(plan(ORDER.free, false, off, Date.now())[0].name, 'openrouter');
});
test('razmišljanje modela se ne vidi, i kad stigne u delovima', async () => {
  const { unthought } = await import('../supabase/functions/ai/tok.ts');
  const run = async (raw: string, by: number) => { let out = ''; for await (const p of unthought((async function* () { for (let i = 0; i < raw.length; i += by) yield { text: raw.slice(i, i + by) }; })())) out += p.text ?? ''; return out; };
  for (const by of [1, 3, 500]) {
    assert.equal(await run('<think>Korisnik pita</think>\n\nSutra je sunčano. 1 < 2', by), 'Sutra je sunčano. 1 < 2');
    assert.equal(await run('Obično <think> u sredini', by), 'Obično <think> u sredini'); assert.equal(await run('<', by), '<'); assert.equal(await run('<think>bez kraja', by), '');
  }
});
test('zajednička memorija: isti posao jednom, greška i prazno se ne pamte, staro ističe', async () => {
  const { cache } = await import('../supabase/functions/vreme/kes.ts');
  let now = 0, made = 0; const get = cache<number>(2, () => now), make = (ms: number) => async () => ({ value: ++made, ms });
  assert.deepEqual(await Promise.all([get('a', make(100)), get('a', make(100))]), [1, 1]); now = 99; assert.equal(await get('a', make(100)), 1); now = 100; assert.equal(await get('a', make(100)), 2);
  assert.equal(await get('b', make(0)), 3); assert.equal(await get('b', make(100)), 4);
  await assert.rejects(get('c', async () => { throw new Error('x'); }), /x/); assert.equal(await get('a', make(100)), 2); assert.equal(await get('c', make(100)), 5);
  assert.equal(await get('a', make(100)), 2); assert.equal(await get('b', make(100)), 6); // „b” najduže nije tražen, pa je izbačen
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
