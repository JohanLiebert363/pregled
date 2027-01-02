import { effortFor, send, TOO_LONG } from '../http.ts';
import { sseData } from '../sse.ts';
import { AppError, type Completion, type CompletionRequest, type FetchLike, type Message, type ToolCall, type Usage } from '../types.ts';

const BASE = 'https://generativelanguage.googleapis.com/v1beta';

export function geminiContents(messages: Message[]): unknown[] {
  const out: unknown[] = [];
  for (const message of messages) {
    if (message.role === 'user') out.push({ role: 'user', parts: [{ text: message.text }] });
    else if (message.role === 'tool') {
      out.push({
        role: 'user',
        parts: message.results.map((r) => ({
          functionResponse: { ...(r.id.startsWith('local_') ? {} : { id: r.id }), name: r.name, response: r.isError ? { error: r.content } : { output: r.content } },
        })),
      });
    } else if (message.provider === 'gemini' && message.raw) out.push({ role: 'model', parts: message.raw });
    else {
      const parts = [
        ...(message.text.trim() ? [{ text: message.text }] : []),
        // Gemini 3 wants a signature on calls. This documented value marks calls that another AI made.
        ...message.toolCalls.map((c, i) => ({
          functionCall: { ...(c.id.startsWith('local_') ? {} : { id: c.id }), name: c.name, args: c.args },
          ...(i === 0 ? { thoughtSignature: 'skip_thought_signature_validator' } : {}),
        })),
      ];
      if (parts.length) out.push({ role: 'model', parts });
    }
  }
  return out;
}

export async function completeGemini(request: CompletionRequest, fetcher: FetchLike): Promise<Completion> {
  const thinks = /gemini-([3-9]|\d\d)/.test(request.model);
  const effort = effortFor(request, thinks);
  const response = await send('Gemini', fetcher, `${BASE}/models/${encodeURIComponent(request.model)}:streamGenerateContent?alt=sse`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': request.apiKey },
    signal: request.signal,
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: request.system }] },
      contents: geminiContents(request.messages),
      ...(request.tools.length ? { tools: [{ functionDeclarations: request.tools }] } : {}),
      ...(thinks && effort !== 'default' ? { generationConfig: { thinkingConfig: { thinkingLevel: effort } } } : {}),
    }),
  });
  const parts: any[] = [];
  const toolCalls: ToolCall[] = [];
  const usage: Usage = { input: 0, cacheRead: 0, cacheWrite: 0, output: 0 };
  let text = '';
  let finish: string | undefined;
  for await (const data of sseData(response.body, request.signal)) {
    const event = JSON.parse(data);
    if (event.error) throw new AppError(`Gemini: ${event.error.message ?? 'something went wrong.'}`, { status: event.error.code });
    if (event.promptFeedback?.blockReason) throw new AppError('Gemini declined this request.');
    const candidate = event.candidates?.[0];
    for (const part of candidate?.content?.parts ?? []) {
      const last = parts[parts.length - 1];
      const plain = typeof part.text === 'string' && !part.thoughtSignature;
      if (plain && last && typeof last.text === 'string' && !last.thoughtSignature && !!last.thought === !!part.thought) last.text += part.text;
      else parts.push({ ...part });
      if (part.functionCall) {
        const id = part.functionCall.id ?? `local_${Date.now().toString(36)}_${toolCalls.length}`;
        toolCalls.push({ id, name: part.functionCall.name, args: part.functionCall.args ?? {} });
      } else if (typeof part.text === 'string' && !part.thought) {
        text += part.text;
        if (part.text) request.onText(part.text);
      }
    }
    finish = candidate?.finishReason ?? finish;
    const u = event.usageMetadata;
    if (u) {
      usage.cacheRead = u.cachedContentTokenCount ?? 0;
      usage.input = (u.promptTokenCount ?? 0) - usage.cacheRead;
      usage.output = (u.candidatesTokenCount ?? 0) + (u.thoughtsTokenCount ?? 0);
    }
  }
  if (request.signal.aborted) throw new Error('aborted');
  if (!finish) throw new AppError('The connection to Gemini was lost.');
  if (finish === 'MAX_TOKENS') return { text: text + TOO_LONG, toolCalls: [], usage };
  if (finish !== 'STOP') throw new AppError(`Gemini stopped without finishing (${finish}). Try again.`);
  return { text, toolCalls, raw: parts, usage };
}

export async function geminiModels(apiKey: string, fetcher: FetchLike): Promise<string[]> {
  const response = await send('Gemini', fetcher, `${BASE}/models?pageSize=200`, { headers: { 'x-goog-api-key': apiKey } });
  return ((await response.json()).models ?? [])
    .filter((model: any) => model.supportedGenerationMethods?.includes('generateContent'))
    .map((model: any) => String(model.name).replace(/^models\//, ''))
    .filter((id: string) => /^gemini-/.test(id) && !/tts|image|audio|live|embedding|robotics|computer/.test(id))
    .sort()
    .reverse();
}
