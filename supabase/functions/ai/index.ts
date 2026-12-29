// Zajednički AI za prijavljene korisnike. Ključ je samo ovde, u tajnama projekta: ANTHROPIC_API_KEY ili GEMINI_API_KEY.
// Pitanja, mejlovi i odgovori se ne čuvaju i ne upisuju u dnevnik. Koliko ko sme određuje tabela `planovi`, a ne telefon.
import Anthropic from 'npm:@anthropic-ai/sdk';
import { admin, reply, who } from './ko.ts';
import { type Ask, first, readAsk, readMail } from './pitanje.ts';

const ALL = Number(Deno.env.get('AI_DNEVNO_UKUPNO') ?? 2000), MAX_BODY = 200_000;
const LITE = 'gemini-3.5-flash-lite', STRONG = Deno.env.get('GEMINI_MODEL_JACI') ?? 'gemini-3.6-flash';
type Fail = { status: number; error: string };
const BUSY: Fail = { status: 503, error: 'zauzet' }, NO: Fail = { status: 422, error: 'odbijeno' };

async function claude(key: string, a: Ask, out: number): Promise<string | Fail> {
  const r = await new Anthropic({ apiKey: key, maxRetries: 1, timeout: 50_000 }).messages.create({
    model: 'claude-haiku-5-5', max_tokens: out, output_config: { effort: 'low' }, system: a.system, messages: a.turns.map((t) => ({ role: t.role, content: t.text })),
  });
  if (r.stop_reason === 'refusal') return NO;
  return r.content.map((b) => (b.type === 'text' ? b.text : '')).join('');
}
async function gemini(key: string, a: Ask, out: number, model: string): Promise<string | Fail> {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, signal: AbortSignal.timeout(model === LITE ? 40_000 : 25_000),
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: a.system }] }, contents: a.turns.map((t) => ({ role: t.role === 'user' ? 'user' : 'model', parts: [{ text: t.text }] })),
      // Jači model razmišlja pre odgovora, a i to se broji u izlaz.
      generationConfig: { maxOutputTokens: out + (model === LITE ? 0 : 3000), ...(model === LITE ? {} : { thinkingConfig: { thinkingLevel: 'low' } }), ...(a.json ? { responseMimeType: 'application/json' } : {}) },
    }),
  });
  if (!r.ok) throw new Error(`Gemini ${model} ${r.status}`);
  const parts = (await r.json()).candidates?.[0]?.content?.parts;
  return parts ? parts.filter((p: { thought?: boolean }) => !p.thought).map((p: { text?: string }) => p.text ?? '').join('') : NO;
}
/** Google ume da vrati 503 kad je model preopterećen, a sledeći pokušaj obično prođe. */
async function sure(g: string, a: Ask, out: number): Promise<string | Fail> {
  for (let i = 0; ; i++) {
    try { return await gemini(g, a, out, LITE); }
    catch (e) { if (i === 2 || !(e instanceof Error) || !/ 50\d$/.test(e.message)) throw e; }
    await new Promise((r) => setTimeout(r, 700 * (i + 1)));
  }
}
/** Pro i Business dobijaju jači model. Kad kasni, pita se i običan, pa korisnik dobije odgovor koji stigne prvi. */
async function answer(a: Ask, out: number, paid: boolean): Promise<string | Fail> {
  const c = Deno.env.get('ANTHROPIC_API_KEY'), g = Deno.env.get('GEMINI_API_KEY')!;
  if (c) return claude(c, a, out);
  if (!paid || !a.strong) return sure(g, a, out);
  const best = gemini(g, a, out, STRONG).then((v) => (typeof v === 'string' && v.trim() ? v : null))
    .catch((e) => { console.warn('ai', e instanceof Error ? `${e.name} ${e.message.slice(0, 80)}` : 'greška'); return null; });
  return first(best, () => sure(g, a, out), 4000);
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return reply(405, { error: 'metod' });
  let taken: { user: string; kind: string } | null = null;
  try {
    const me = await who(req);
    if (me instanceof Response) return me;
    if (!Deno.env.get('ANTHROPIC_API_KEY') && !Deno.env.get('GEMINI_API_KEY')) return reply(503, { error: 'nije-podesen' });
    if (Number(req.headers.get('content-length') ?? 0) > MAX_BODY) return reply(413, { error: 'pitanje' });
    const raw = await req.text();
    if (raw.length > MAX_BODY) return reply(413, { error: 'pitanje' });
    let body: unknown = null;
    try { body = JSON.parse(raw); } catch { /* readAsk odbija null */ }
    const ask = readAsk(body);
    if (!ask) return reply(400, { error: 'pitanje' });
    const { data, error } = await admin.rpc('ai_zauzmi', { p_user: me.id, p_vrsta: ask.kind, p_all: ALL });
    if (error) throw new Error(`limit: ${error.message}`);
    if (data.ishod !== 'ok') return reply(data.ishod === 'plan' ? 403 : 429, { error: data.ishod, plan: data.plan });
    taken = { user: me.id, kind: ask.kind };
    const back = async (f: Fail) => { await admin.rpc('ai_vrati', { p_user: me.id, p_vrsta: ask.kind }); taken = null; return reply(f.status, { error: f.error }); };
    if (ask.business && data.plan !== 'business') return await back({ status: 403, error: 'plan' });
    if (ask.system.length + ask.turns.reduce((n, t) => n + t.text.length, 0) > (ask.kind === 'posta' ? 60_000 : data.znakova)) return await back({ status: 400, error: 'pitanje' });
    const said = await answer(ask, ask.json ? 3000 : data.izlaz, data.plan !== 'free');
    if (typeof said !== 'string') return await back(said);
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
