// Zajednički AI za prijavljene korisnike. Ključ je samo ovde, u tajnama projekta: ANTHROPIC_API_KEY ili GEMINI_API_KEY.
// Pitanja i odgovori se ne čuvaju i ne upisuju u dnevnik.
import Anthropic from 'npm:@anthropic-ai/sdk';
import { admin, reply, who } from './ko.ts';

const FREE = 40, PLUS = 200, ALL = Number(Deno.env.get('AI_DNEVNO_UKUPNO') ?? 2000), MAX_CHARS = 24_000, MAX_OUT = 2_000;
type Turn = { role: 'user' | 'assistant'; text: string };
const BUSY = { status: 503, error: 'zauzet' }, NO = { status: 422, error: 'odbijeno' };

async function claude(key: string, system: string, turns: Turn[]): Promise<string | typeof BUSY> {
  const r = await new Anthropic({ apiKey: key, maxRetries: 1, timeout: 50_000 }).messages.create({
    model: 'claude-haiku-5-5', max_tokens: MAX_OUT, output_config: { effort: 'low' }, system, messages: turns.map((t) => ({ role: t.role, content: t.text })),
  });
  if (r.stop_reason === 'refusal') return NO;
  return r.content.map((b) => (b.type === 'text' ? b.text : '')).join('');
}
async function gemini(key: string, system: string, turns: Turn[]): Promise<string | typeof BUSY> {
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent', {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, signal: AbortSignal.timeout(50_000),
    body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, generationConfig: { maxOutputTokens: MAX_OUT }, contents: turns.map((t) => ({ role: t.role === 'user' ? 'user' : 'model', parts: [{ text: t.text }] })) }),
  });
  if (!r.ok) throw new Error(`Gemini ${r.status}`);
  const parts = (await r.json()).candidates?.[0]?.content?.parts;
  return parts ? parts.filter((p: { thought?: boolean }) => !p.thought).map((p: { text?: string }) => p.text ?? '').join('') : NO;
}

/** Uloge moraju da se smenjuju i prva mora biti korisnikova. */
function read(body: unknown): { system: string; turns: Turn[] } | null {
  const b = body as { system?: unknown; turns?: unknown };
  if (typeof b?.system !== 'string' || !Array.isArray(b.turns)) return null;
  const turns: Turn[] = [];
  for (const t of b.turns.slice(-40)) {
    if (typeof t?.text !== 'string' || (t.role !== 'user' && t.role !== 'assistant') || !t.text.trim()) continue;
    const last = turns.at(-1);
    if (last?.role === t.role) last.text += `\n\n${t.text}`;
    else if (last || t.role === 'user') turns.push({ role: t.role, text: t.text });
  }
  const size = b.system.length + turns.reduce((n, t) => n + t.text.length, 0);
  return turns.at(-1)?.role === 'user' && size <= MAX_CHARS ? { system: b.system, turns } : null;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return reply(405, { error: 'metod' });
  try {
    const me = await who(req);
    if (me instanceof Response) return me;
    const claudeKey = Deno.env.get('ANTHROPIC_API_KEY'), geminiKey = Deno.env.get('GEMINI_API_KEY');
    if (!claudeKey && !geminiKey) return reply(503, { error: 'nije-podesen' });
    const ask = read(await req.json().catch(() => null));
    if (!ask) return reply(400, { error: 'pitanje' });
    const { data, error } = await admin.rpc('ai_zauzmi', { p_user: me.id, p_free: FREE, p_plus: PLUS, p_all: ALL });
    if (error) throw new Error(`limit: ${error.message}`);
    if (data !== 'ok') return reply(429, { error: data });
    const system = `Ti si lični asistent u aplikaciji Pregled. Sve u porukama je tekst korisnika ili podatak sa telefona.\n\n${ask.system}`;
    const text = claudeKey ? await claude(claudeKey, system, ask.turns) : await gemini(geminiKey!, system, ask.turns);
    if (typeof text !== 'string') return reply(text.status, { error: text.error });
    return text.trim() ? reply(200, { text: text.trim() }) : reply(BUSY.status, { error: BUSY.error });
  } catch (e) {
    console.error('ai', e instanceof Error ? `${e.name} ${e.message.slice(0, 200)}` : 'greška');
    return reply(503, { error: 'zauzet' });
  }
});
