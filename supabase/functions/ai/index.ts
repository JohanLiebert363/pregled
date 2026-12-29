// Zajednički AI za prijavljene korisnike. Ključ je samo ovde, u tajnama projekta: ANTHROPIC_API_KEY ili GEMINI_API_KEY.
// Pitanja, mejlovi i odgovori se ne čuvaju i ne upisuju u dnevnik. Koliko ko sme određuje tabela `planovi`, a ne telefon.
import Anthropic from 'npm:@anthropic-ai/sdk';
import { admin, claims, reply, who } from './ko.ts';
import { type Ask, first, geminiText, readAsk, readMail } from './pitanje.ts';

const ALL = Number(Deno.env.get('AI_DNEVNO_UKUPNO') ?? 2000), MAX_BODY = 200_000;
const LITE = 'gemini-3.5-flash-lite', STRONG = Deno.env.get('GEMINI_MODEL_JACI') ?? 'gemini-3.6-flash';
const WAIT = 2500;
type Fail = { status: number; error: string };
const BUSY: Fail = { status: 503, error: 'zauzet' }, NO: Fail = { status: 422, error: 'odbijeno' };

async function claude(key: string, a: Ask, out: number): Promise<string | Fail> {
  const r = await new Anthropic({ apiKey: key, maxRetries: 1, timeout: 50_000 }).messages.create({
    model: 'claude-haiku-5-5', max_tokens: out, output_config: { effort: 'low' }, system: a.system, messages: a.turns.map((t) => ({ role: t.role, content: t.text })),
  });
  if (r.stop_reason === 'refusal') return NO;
  return r.content.map((b) => (b.type === 'text' ? b.text : '')).join('');
}
/** Odgovor koji je počeo da stiže: prvi deo teksta, pa ostatak. */
type Open = { text: string; rest: AsyncIterator<string>; stop: () => void };
/** Traje dok ne stigne prvi deo teksta. */
async function gemini(key: string, a: Ask, out: number, model: string): Promise<Open | Fail> {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 45_000), stop = () => { clearTimeout(timer); ctl.abort(); }, from = Date.now();
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`, {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, signal: ctl.signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: a.system }] }, contents: a.turns.map((t) => ({ role: t.role === 'user' ? 'user' : 'model', parts: [{ text: t.text }] })),
        // Jači model razmišlja pre odgovora, a i to se broji u izlaz.
        generationConfig: { maxOutputTokens: out + (model === LITE ? 0 : 3000), ...(model === LITE ? {} : { thinkingConfig: { thinkingLevel: 'low' } }), ...(a.json ? { responseMimeType: 'application/json' } : {}) },
      }),
    });
    if (!r.ok || !r.body) throw new Error(`Gemini ${model} ${r.status}`);
    const rest = geminiText(r.body)[Symbol.asyncIterator](), head = await rest.next();
    console.log('ai', model, 'prvi tekst', Date.now() - from, 'ms');
    if (head.done) { stop(); return NO; }
    return { text: head.value, rest, stop };
  } catch (e) { stop(); throw e; }
}
/** Google ume da vrati 503 kad je model preopterećen, a sledeći pokušaj obično prođe. */
async function sure(g: string, a: Ask, out: number): Promise<Open | Fail> {
  for (let i = 0; ; i++) {
    try { return await gemini(g, a, out, LITE); }
    catch (e) { if (i === 2 || !(e instanceof Error) || !/ 50\d$/.test(e.message)) throw e; }
    await new Promise((r) => setTimeout(r, 400 * (i + 1)));
  }
}
let slowUntil = 0;
/** Pro i Business dobijaju jači model. Kad njegov tekst ne počne za WAIT, pita se i običan, pa korisnik dobije ko prvi počne. Posle toga se jači tri minuta ne čeka. */
async function answer(a: Ask, out: number, paid: boolean): Promise<Open | Fail> {
  const c = Deno.env.get('ANTHROPIC_API_KEY'), g = Deno.env.get('GEMINI_API_KEY')!;
  if (c) { const v = await claude(c, a, out); return typeof v === 'string' ? { text: v, rest: { next: () => Promise.resolve({ done: true, value: undefined }) }, stop() {} } : v; }
  if (!paid || !a.strong || Date.now() < slowUntil) return sure(g, a, out);
  const quiet = (e: unknown) => { console.warn('ai', e instanceof Error ? `${e.name} ${e.message.slice(0, 80)}` : 'greška'); return null; };
  const best = gemini(g, a, out, STRONG).then((v) => ('text' in v ? v : null)).catch(quiet);
  let other: Promise<Open | Fail> | null = null;
  const got = await first<Open | Fail>(best, () => (other = sure(g, a, out)), WAIT);
  if (got !== await Promise.race([best, null])) slowUntil = Date.now() + 180_000;
  for (const p of [best, other]) p?.then((v) => { if (v && v !== got && 'stop' in v) v.stop(); }, () => {}); // sporiji se prekida
  return got;
}

/** Tekst ide na telefon čim stigne: {t} je sledeći deo, a na kraju {kraj, ostalo}. */
function live(got: Open, left: number): Response {
  const enc = new TextEncoder(), line = (v: unknown) => enc.encode(`data: ${JSON.stringify(v)}\n\n`);
  return new Response(new ReadableStream({
    start(c) { c.enqueue(line({ t: got.text })); },
    async pull(c) {
      try { const n = await got.rest.next(); if (!n.done) return c.enqueue(line({ t: n.value })); c.enqueue(line({ kraj: true, ostalo: left })); }
      catch (e) { console.error('ai prekid', e instanceof Error ? e.name : 'greška'); c.enqueue(line({ error: 'zauzet' })); }
      got.stop(); c.close();
    },
    cancel() { got.stop(); },
  }), { headers: { 'content-type': 'text/event-stream', 'cache-control': 'no-cache' } });
}

Deno.serve(async (req) => {
  if (req.method === 'GET') return new Response(null, { status: 204 }); // budi funkciju dok korisnik još piše
  if (req.method !== 'POST') return reply(405, { error: 'metod' });
  let taken: { user: string; kind: string } | null = null;
  try {
    if (!Deno.env.get('ANTHROPIC_API_KEY') && !Deno.env.get('GEMINI_API_KEY')) return reply(503, { error: 'nije-podesen' });
    if (Number(req.headers.get('content-length') ?? 0) > MAX_BODY) return reply(413, { error: 'pitanje' });
    const raw = await req.text();
    if (raw.length > MAX_BODY) return reply(413, { error: 'pitanje' });
    let body: unknown = null;
    try { body = JSON.parse(raw); } catch { /* readAsk odbija null */ }
    const ask = readAsk(body);
    if (!ask) return reply(400, { error: 'pitanje' });
    // Potpis tokena je već proverio Supabase, pa se korisnik i njegovo ograničenje proveravaju istovremeno.
    const id = claims(req).sub;
    const [me, { data, error }] = await Promise.all([who(req), admin.rpc('ai_zauzmi', { p_user: id, p_vrsta: ask.kind, p_all: ALL })]);
    if (!error && data.ishod === 'ok') taken = { user: id, kind: ask.kind };
    if (me instanceof Response) { if (taken) await admin.rpc('ai_vrati', { p_user: id, p_vrsta: ask.kind }); return me; }
    if (error) throw new Error(`limit: ${error.message}`);
    if (data.ishod !== 'ok') return reply(data.ishod === 'plan' ? 403 : 429, { error: data.ishod, plan: data.plan });
    const back = async (f: Fail) => { await admin.rpc('ai_vrati', { p_user: me.id, p_vrsta: ask.kind }); taken = null; return reply(f.status, { error: f.error }); };
    if (ask.business && data.plan !== 'business') return await back({ status: 403, error: 'plan' });
    if (ask.system.length + ask.turns.reduce((n, t) => n + t.text.length, 0) > (ask.kind === 'posta' ? 60_000 : data.znakova)) return await back({ status: 400, error: 'pitanje' });
    const got = await answer(ask, ask.json ? 3000 : data.izlaz, data.plan !== 'free');
    if (!('text' in got)) return await back(got);
    if (ask.live) return live(got, data.ostalo);
    let said = got.text;
    for (let n = await got.rest.next(); !n.done; n = await got.rest.next()) said += n.value;
    got.stop();
    if (ask.mails) {
      const mails = readMail(said, ask.mails);
      return mails ? reply(200, { mejlovi: mails, ostalo: data.ostalo }) : await back(BUSY);
    }
    return said.trim() ? reply(200, { text: said.trim(), ostalo: data.ostalo }) : await back(BUSY);
  } catch (e) {
    console.error('ai', e instanceof Error ? `${e.name} ${e.message.slice(0, 200)}` : 'greška');
    if (taken) await admin.rpc('ai_vrati', { p_user: taken.user, p_vrsta: taken.kind }).then(() => {}, () => {});
    return reply(503, { error: 'zauzet' });
  }
});
