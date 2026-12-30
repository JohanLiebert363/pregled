// Ovde se zovu kompanije za AI. Svaka vraća isti oblik: prvi deo teksta čim stigne, pa ostatak, pa koliko je potrošeno.
import Anthropic from 'npm:@anthropic-ai/sdk@1.25.0';
import { Down, guess, type Name, type Used } from './lanac.ts';
import type { Ask } from './pitanje.ts';
import { sse } from './tok.ts';

const env = (n: string) => Deno.env.get(n)?.trim() || '';
const KEYS: Record<Name, string> = { claude: 'ANTHROPIC_API_KEY', gemini: 'GEMINI_API_KEY', 'gemini-jaci': 'GEMINI_API_KEY', mistral: 'MISTRAL_API_KEY' };
/** Kompanije sa ključem, najjeftinija prva. AI_REDOSLED menja redosled, na primer "gemini-jaci,claude,gemini". */
export const have = (): Name[] => {
  const want = env('AI_REDOSLED').split(',').map((s) => s.trim()).filter((n): n is Name => Object.hasOwn(KEYS, n));
  return (want.length ? [...new Set(want)] : ['claude', 'gemini-jaci', 'gemini', 'mistral'] as Name[]).filter((n) => env(KEYS[n]));
};
const LITE = 'gemini-3.5-flash-lite', STRONG = () => env('GEMINI_MODEL_JACI') || 'gemini-3.6-flash';

/** Odgovor koji je počeo da stiže. `used` važi i kad je prekinut. */
export type Open = { text: string; rest: AsyncIterator<string>; stop: () => void; used: () => Used };
/** AI je odbio pitanje. To je odgovor, pa se druga kompanija ne pita. */
export const REFUSED = 'odbijeno';
type Piece = { text?: string; in?: number; out?: number; refused?: boolean };

const size = (a: Ask) => a.system.length + a.turns.reduce((n, t) => n + t.text.length, 0);
export const inputOf = (a: Ask): number => guess(size(a), !!a.image);

async function* claude(a: Ask, out: number, signal: AbortSignal): AsyncGenerator<Piece> {
  const list = await new Anthropic({ apiKey: env('ANTHROPIC_API_KEY'), maxRetries: 0, timeout: 45_000 }).messages.create({
    // Jači odgovor sme malo da razmisli, a to se broji u izlaz. Običan odgovara odmah.
    model: 'claude-haiku-5-5', max_tokens: out + (a.strong ? 2000 : 0), system: a.system, stream: true, output_config: { effort: 'low' }, thinking: a.strong ? { type: 'adaptive' } : { type: 'disabled' },
    messages: a.turns.map((t, i) => ({ role: t.role, content: a.image && !i ? [{ type: 'image' as const, source: { type: 'base64' as const, media_type: 'image/jpeg' as const, data: a.image } }, { type: 'text' as const, text: t.text }] : t.text })),
  }, { signal });
  for await (const e of list) {
    if (e.type === 'message_start') yield { in: e.message.usage.input_tokens };
    else if (e.type === 'content_block_delta' && e.delta.type === 'text_delta') yield { text: e.delta.text };
    else if (e.type === 'message_delta') yield { out: e.usage.output_tokens, refused: e.delta.stop_reason === 'refusal' };
  }
}
async function post(name: Name, url: string, headers: Record<string, string>, body: unknown, signal: AbortSignal): Promise<ReadableStream<Uint8Array>> {
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body), signal });
  if (r.ok && r.body) return r.body;
  await r.body?.cancel(); throw new Down(name, r.status);
}
async function* gemini(name: Name, a: Ask, out: number, signal: AbortSignal): AsyncGenerator<Piece> {
  const strong = name === 'gemini-jaci';
  const body = await post(name, `https://generativelanguage.googleapis.com/v1beta/models/${strong ? STRONG() : LITE}:streamGenerateContent?alt=sse`, { 'x-goog-api-key': env('GEMINI_API_KEY') }, {
    systemInstruction: { parts: [{ text: a.system }] }, contents: a.turns.map((t, i) => ({ role: t.role === 'user' ? 'user' : 'model', parts: [...(a.image && !i ? [{ inlineData: { mimeType: 'image/jpeg', data: a.image } }] : []), { text: t.text }] })),
    // Jači model i na najnižem nivou ume malo da razmišlja, a i to se broji u izlaz.
    generationConfig: { maxOutputTokens: out + (strong ? 3000 : 0), ...(strong ? { thinkingConfig: { thinkingLevel: 'minimal' } } : {}), ...(a.json ? { responseMimeType: 'application/json' } : {}) },
  }, signal);
  for await (const v of sse(body)) {
    if (v.error) throw new Down(name, v.error.code ?? 500);
    const u = v.usageMetadata;
    yield { text: (v.candidates?.[0]?.content?.parts ?? []).map((p: { thought?: boolean; text?: string }) => (p.thought ? '' : p.text ?? '')).join(''), ...(u ? { in: u.promptTokenCount, out: (u.candidatesTokenCount ?? 0) + (u.thoughtsTokenCount ?? 0) } : {}) };
  }
}
async function* mistral(a: Ask, out: number, signal: AbortSignal): AsyncGenerator<Piece> {
  const body = await post('mistral', 'https://api.mistral.ai/v1/chat/completions', { authorization: `Bearer ${env('MISTRAL_API_KEY')}` }, {
    model: 'mistral-small-latest', max_tokens: out, stream: true,
    messages: [{ role: 'system', content: a.system }, ...a.turns.map((t, i) => ({ role: t.role, content: a.image && !i ? [{ type: 'image_url', image_url: `data:image/jpeg;base64,${a.image}` }, { type: 'text', text: t.text }] : t.text }))],
  }, signal);
  for await (const v of sse(body)) {
    const c = v.choices?.[0]?.delta?.content;
    yield { text: typeof c === 'string' ? c : Array.isArray(c) ? c.map((p: { type?: string; text?: string }) => (p.type === 'text' ? p.text ?? '' : '')).join('') : '', in: v.usage?.prompt_tokens, out: v.usage?.completion_tokens };
  }
}

/** Traje dok ne stigne prvi deo teksta. */
export async function ask(name: Name, a: Ask, out: number, off: AbortSignal): Promise<Open | typeof REFUSED> {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 45_000), stop = () => { clearTimeout(timer); ctl.abort(); }, from = Date.now();
  const signal = AbortSignal.any([ctl.signal, off]), used: Partial<Used> = {};
  let chars = 0, refused = false;
  const text = (async function* () {
    const list = name === 'claude' ? claude(a, out, signal) : name === 'mistral' ? mistral(a, out, signal) : gemini(name, a, out, signal);
    for await (const p of list) {
      if (p.in) used.in = p.in; if (p.out) used.out = p.out; if (p.refused) refused = true;
      if (p.text) { chars += p.text.length; yield p.text; }
    }
  })();
  try {
    const head = await text.next();
    console.log('ai', name, 'prvi tekst', Date.now() - from, 'ms');
    if (head.done) { stop(); if (refused || name.startsWith('gemini')) return REFUSED; throw new Down(name, 500); }
    return { text: head.value, rest: text, stop, used: () => ({ in: used.in ?? inputOf(a), out: Math.max(used.out ?? 0, guess(chars)) }) };
  } catch (e) {
    stop();
    throw e instanceof Down ? e : new Down(name, e instanceof Anthropic.APIError && e.status ? (/credit balance/i.test(e.message) ? 402 : e.status) : 0);
  }
}
