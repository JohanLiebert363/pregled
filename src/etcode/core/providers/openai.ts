import { effortFor, parseArgs, send, TOO_LONG } from '../http.ts';
import { sseData } from '../sse.ts';
import { AppError, type Completion, type CompletionRequest, type FetchLike, type Message, type ToolCall, type Usage } from '../types.ts';

const BASE = 'https://api.openai.com/v1';
export const isReasoning = (model: string) => /^(o\d|gpt-[5-9])/.test(model) && !/chat/.test(model);

export function openaiInput(messages: Message[], model: string): unknown[] {
  const out: unknown[] = [];
  for (const message of messages) {
    if (message.role === 'user') out.push({ role: 'user', content: message.text });
    else if (message.role === 'tool') {
      for (const r of message.results) out.push({ type: 'function_call_output', call_id: r.id, output: r.isError ? `Error: ${r.content}` : r.content });
    } else {
      // Encrypted reasoning only means something to the model that wrote it.
      if (message.provider === 'openai' && message.model === model && Array.isArray(message.raw)) out.push(...message.raw);
      if (message.text.trim()) out.push({ role: 'assistant', content: message.text });
      for (const c of message.toolCalls) out.push({ type: 'function_call', call_id: c.id, name: c.name, arguments: JSON.stringify(c.args) });
    }
  }
  return out;
}

export async function completeOpenAI(request: CompletionRequest, fetcher: FetchLike): Promise<Completion> {
  const reasoning = isReasoning(request.model);
  const effort = effortFor(request, reasoning && !/pro/.test(request.model));
  const response = await send('OpenAI', fetcher, `${BASE}/responses`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${request.apiKey}` },
    signal: request.signal,
    body: JSON.stringify({
      model: request.model,
      instructions: request.system,
      input: openaiInput(request.messages, request.model),
      ...(request.tools.length ? { tools: request.tools.map((t) => ({ type: 'function', name: t.name, description: t.description, parameters: t.parameters, strict: false })) } : {}),
      stream: true,
      store: false,
      ...(reasoning ? { include: ['reasoning.encrypted_content'] } : {}),
      ...(reasoning && effort !== 'default' ? { reasoning: { effort } } : {}),
    }),
  });
  let final: any = null;
  let streamed = '';
  for await (const data of sseData(response.body, request.signal)) {
    if (data === '[DONE]') break;
    const event = JSON.parse(data);
    if (event.type === 'response.output_text.delta' || event.type === 'response.refusal.delta') {
      streamed += event.delta;
      request.onText(event.delta);
    } else if (event.type === 'response.completed' || event.type === 'response.incomplete') final = event.response;
    else if (event.type === 'response.failed') {
      const code = event.response?.error?.code;
      throw new AppError(`OpenAI: ${event.response?.error?.message ?? 'the reply failed.'}`, { status: code === 'rate_limit_exceeded' ? 429 : 500 });
    } else if (event.type === 'error') throw new AppError(`OpenAI: ${event.message ?? 'something went wrong.'}`, { status: 500 });
  }
  if (request.signal.aborted) throw new Error('aborted');
  if (!final) throw new AppError('The connection to OpenAI was lost.');
  const cached = final.usage?.input_tokens_details?.cached_tokens ?? 0;
  const usage: Usage = {
    input: (final.usage?.input_tokens ?? 0) - cached,
    cacheRead: cached,
    cacheWrite: 0,
    output: final.usage?.output_tokens ?? 0,
  };
  if (final.status === 'incomplete') return { text: streamed + TOO_LONG, toolCalls: [], usage };
  const output: any[] = final.output ?? [];
  const toolCalls: ToolCall[] = output
    .filter((item) => item.type === 'function_call')
    .map((item) => ({ id: item.call_id, name: item.name, ...parseArgs(item.arguments) }));
  const raw = output
    .filter((item) => item.type === 'reasoning' && item.encrypted_content)
    .map((item) => ({ type: 'reasoning', id: item.id, summary: item.summary ?? [], encrypted_content: item.encrypted_content }));
  return { text: streamed, toolCalls, raw, usage };
}

export async function openaiModels(apiKey: string, fetcher: FetchLike): Promise<string[]> {
  const response = await send('OpenAI', fetcher, `${BASE}/models`, { headers: { authorization: `Bearer ${apiKey}` } });
  return ((await response.json()).data ?? [])
    .map((model: any) => String(model.id))
    .filter((id: string) => /^(gpt-[4-9]|o\d)/.test(id) && !/audio|realtime|image|tts|transcribe|search|instruct|live/.test(id))
    .sort()
    .reverse();
}
