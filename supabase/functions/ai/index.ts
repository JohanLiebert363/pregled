// Zajednički AI za prijavljene korisnike. Ključ je samo ovde, u tajnama projekta: ANTHROPIC_API_KEY ili GEMINI_API_KEY.
// Pitanja, mejlovi i odgovori se ne čuvaju i ne upisuju u dnevnik. Koliko ko sme određuje tabela `planovi`, a ne telefon.
import Anthropic from 'npm:@anthropic-ai/sdk';
import { admin, claims, reply, who } from './ko.ts';
import { type Ask, first, geminiText, MAX_IMAGE, readAsk, readMail, readPhoto } from './pitanje.ts';

const ALL = Number(Deno.env.get('AI_DNEVNO_UKUPNO') ?? 2000), MAX_BODY = 200_000, MAX_ALL = MAX_IMAGE + 2000; // slika je jedina veća
declare const EdgeRuntime: { waitUntil(p: PromiseLike<unknown>): void };
const LITE = 'gemini-3.5-flash-lite', STRONG = Deno.env.get('GEMINI_MODEL_JACI') ?? 'gemini-3.6-flash';
// Običan model počne za oko pola sekunde, a ponekad čeka u redu kod Google-a i deset. Jači na besplatnom nalogu ume da čeka i četrdeset.
const WAIT = 1000, AGAIN = 1500, SKIP = 15 * 60_000;
type Fail = { status: number; error: string };
const BUSY: Fail = { status: 503, error: 'zauzet' }, NO: Fail = { status: 422, error: 'odbijeno' };

async function claude(key: string, a: Ask, out: number): Promise<string | Fail> {
  const r = await new Anthropic({ apiKey: key, maxRetries: 1, timeout: 50_000 }).messages.create({
    model: 'claude-haiku-5-5', max_tokens: out, output_config: { effort: 'low' }, system: a.system, messages: a.turns.map((t, i) => ({ role: t.role, content: a.image && !i ? [{ type: 'image' as const, source: { type: 'base64' as const, media_type: 'image/jpeg' as const, data: a.image } }, { type: 'text' as const, text: t.text }] : t.text })),
  });
  if (r.stop_reason === 'refusal') return NO;
  return r.content.map((b) => (b.type === 'text' ? b.text : '')).join('');
}
/** Odgovor koji je počeo da stiže: prvi deo teksta, pa ostatak. */
type Open = { text: string; rest: AsyncIterator<string>; stop: () => void };
/** Traje dok ne stigne prvi deo teksta. */
async function gemini(key: string, a: Ask, out: number, model: string, off: AbortSignal): Promise<Open | Fail> {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 45_000), stop = () => { clearTimeout(timer); ctl.abort(); }, from = Date.now();
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`, {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, signal: AbortSignal.any([ctl.signal, off]),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: a.system }] }, contents: a.turns.map((t, i) => ({ role: t.role === 'user' ? 'user' : 'model', parts: [...(a.image && !i ? [{ inlineData: { mimeType: 'image/jpeg', data: a.image } }] : []), { text: t.text }] })),
        // Jači model i na najnižem nivou ume malo da razmišlja, a i to se broji u izlaz.
        generationConfig: { maxOutputTokens: out + (model === LITE ? 0 : 3000), ...(model === LITE ? {} : { thinkingConfig: { thinkingLevel: 'minimal' } }), ...(a.json ? { responseMimeType: 'application/json' } : {}) },
      }),
    });
    if (!r.ok || !r.body) throw new Error(`Gemini ${model} ${r.status}`);
    const rest = geminiText(r.body)[Symbol.asyncIterator](), head = await rest.next();
    console.log('ai', model, 'prvi tekst', Date.now() - from, 'ms');
    if (head.done) { stop(); return NO; }
    return { text: head.value, rest, stop };
  } catch (e) { stop(); throw e; }
}
type Try = (off: AbortSignal) => Promise<Open | Fail>;
/** Pita `one`, a ako njegov tekst ne počne za `wait` ili ne uspe, pita i `two`. Vraća ko prvi počne, a drugog odmah prekida da ne troši ograničenje kod Google-a. */
async function quicker(one: Try, two: Try, wait: number, off?: AbortSignal): Promise<{ got: Open | Fail; late: boolean }> {
  const a = new AbortController(), b = new AbortController(), on = (c: AbortController) => (off ? AbortSignal.any([c.signal, off]) : c.signal);
  let over = false; // prekinut namerno, pa to nije greška
  const best = one(on(a)).then((v) => ('text' in v ? v : null), (e) => { if (!over && !off?.aborted) console.warn('ai', e instanceof Error ? `${e.name} ${e.message.slice(0, 80)}` : 'greška'); return null; });
  const got = await first<Open | Fail>(best, () => two(on(b)), wait), late = got !== await Promise.race([best, null]);
  over = true; (late ? a : b).abort();
  return { got, late };
}
/** Običan model. Google ume da vrati 503 kad je preopterećen, a sledeći pokušaj obično prođe. */
async function lite(g: string, a: Ask, out: number, off?: AbortSignal): Promise<Open | Fail> {
  const sure: Try = async (stop) => {
    for (let i = 0; ; i++) {
      try { return await gemini(g, a, out, LITE, stop); }
      catch (e) { if (i === 2 || !(e instanceof Error) || !/ 50\d$/.test(e.message)) throw e; }
      await new Promise((r) => setTimeout(r, 400 * (i + 1)));
    }
  };
  return (await quicker(sure, sure, AGAIN, off)).got;
}
/** Pro i Business dobijaju jači model. Kad njegov tekst ne počne za WAIT, pita se i običan. Posle toga se jači neko vreme preskače za sve, da niko ne čeka uzalud. */
async function answer(a: Ask, out: number, strong: boolean): Promise<Open | Fail> {
  const c = Deno.env.get('ANTHROPIC_API_KEY'), g = Deno.env.get('GEMINI_API_KEY')!;
  if (c) { const v = await claude(c, a, out); return typeof v === 'string' ? { text: v, rest: { next: () => Promise.resolve({ done: true, value: undefined }) }, stop() {} } : v; }
  if (!strong) return lite(g, a, out);
  const { got, late } = await quicker((off) => gemini(g, a, out, STRONG, off), (off) => lite(g, a, out, off), WAIT);
  if (late) EdgeRuntime.waitUntil(admin.from('ai_stanje').update({ spor_do: new Date(Date.now() + SKIP).toISOString() }).eq('jedini', true).then(({ error }) => { if (error) console.error('ai stanje', error.message); }));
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
    if (Number(req.headers.get('content-length') ?? 0) > MAX_ALL) return reply(413, { error: 'pitanje' });
    const raw = await req.text();
    if (raw.length > MAX_ALL) return reply(413, { error: 'pitanje' });
    let body: unknown = null;
    try { body = JSON.parse(raw); } catch { /* readAsk odbija null */ }
    const ask = readAsk(body);
    if (!ask) return reply(400, { error: 'pitanje' });
    if (raw.length > MAX_BODY && !ask.image) return reply(413, { error: 'pitanje' });
    // Potpis tokena je već proverio Supabase, pa se korisnik i njegovo ograničenje proveravaju istovremeno.
    const id = claims(req).sub;
    const [me, { data, error }, state] = await Promise.all([
      who(req), admin.rpc('ai_zauzmi', { p_user: id, p_vrsta: ask.kind, p_all: ALL }), ask.strong ? admin.from('ai_stanje').select('spor_do').maybeSingle() : null,
    ]);
    if (!error && data.ishod === 'ok') taken = { user: id, kind: ask.kind };
    if (me instanceof Response) { if (taken) await admin.rpc('ai_vrati', { p_user: id, p_vrsta: ask.kind }); return me; }
    if (error) throw new Error(`limit: ${error.message}`);
    if (data.ishod !== 'ok') return reply(data.ishod === 'plan' ? 403 : 429, { error: data.ishod, plan: data.plan });
    const back = async (f: Fail) => { await admin.rpc('ai_vrati', { p_user: me.id, p_vrsta: ask.kind }); taken = null; return reply(f.status, { error: f.error }); };
    if (ask.business && data.plan !== 'business') return await back({ status: 403, error: 'plan' });
    if (ask.system.length + ask.turns.reduce((n, t) => n + t.text.length, 0) > (ask.kind === 'posta' ? 60_000 : data.znakova)) return await back({ status: 400, error: 'pitanje' });
    const got = await answer(ask, ask.json ? 3000 : data.izlaz, ask.strong && data.plan !== 'free' && !(Date.parse(state?.data?.spor_do ?? '') > Date.now()));
    if (!('text' in got)) return await back(got);
    if (ask.live) return live(got, data.ostalo);
    let said = got.text;
    for (let n = await got.rest.next(); !n.done; n = await got.rest.next()) said += n.value;
    got.stop();
    if (ask.mails) {
      const mails = readMail(said, ask.mails);
      return mails ? reply(200, { mejlovi: mails, ostalo: data.ostalo }) : await back(BUSY);
    }
    if (ask.image) {
      const list = readPhoto(said);
      return list ? reply(200, { stavke: list, ostalo: data.ostalo }) : await back(BUSY);
    }
    return said.trim() ? reply(200, { text: said.trim(), ostalo: data.ostalo }) : await back(BUSY);
  } catch (e) {
    console.error('ai', e instanceof Error ? `${e.name} ${e.message.slice(0, 200)}` : 'greška');
    if (taken) await admin.rpc('ai_vrati', { p_user: taken.user, p_vrsta: taken.kind }).then(() => {}, () => {});
    return reply(503, { error: 'zauzet' });
  }
});
