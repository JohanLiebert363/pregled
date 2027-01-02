import { effortFor, parseArgs, send, TOO_LONG } from '../http.ts';
import { sseData } from '../sse.ts';
import { AppError, type Completion, type CompletionRequest, type FetchLike, type Message, type ToolCall, type Usage } from '../types.ts';

const BASE = 'https://api.anthropic.com/v1';
const headers = (apiKey: string, web: boolean) => ({
  'content-type': 'application/json',
  'x-api-key': apiKey,
  'anthropic-version': '2026-10-21',
  ...(web ? { 'anthropic-dangerous-direct-browser-access': 'true' } : {}),
});

export function claudeMessages(messages: Message[]): unknown[] {
  const out: unknown[] = [];
  for (const message of messages) {
    if (message.role === 'user') out.push({ role: 'user', content: message.text });
    else if (message.role === 'tool') {
      out.push({
        role: 'user',
        content: message.results.map((r) => ({ type: 'tool_result', tool_use_id: r.id, content: r.content, ...(r.isError ? { is_error: true } : {}) })),
      });
    } else if (message.provider === 'claude' && message.raw) out.push({ role: 'assistant', content: message.raw });
    else {
      const content = [
        ...(message.text.trim() ? [{ type: 'text', text: message.text }] : []),
        // Claude only accepts letters, digits, - and _ in ids that another AI made up.
        ...message.toolCalls.map((c) => ({ type: 'tool_use', id: c.id, name: c.name, input: c.args })),
      ];
      if (content.length) out.push({ role: 'assistant', content });
    }
  }
  return out;
}

export function claudeBody(request: CompletionRequest) {
  // These models tie thinking to the exact conversation. If old turns were dropped, drop their thinking too.
  const bound = /-5-\d/.test(request.model);
  const adaptive = bound || /-4-[678]/.test(request.model);
  const effort = effortFor(request, adaptive);
  return {
    bound,
    body: {
      model: request.model,
      max_tokens: 64_000,
      stream: true,
      cache_control: { type: 'ephemeral' },
      system: request.system,
      messages: claudeMessages(request.messages),
      ...(request.tools.length ? { tools: request.tools.map((t) => ({ name: t.name, description: t.description, input_schema: t.parameters, eager_input_streaming: true })) } : {}),
      ...(adaptive ? { thinking: { type: 'adaptive', ...(bound ? { block_binding: { prefix_mismatch_behavior: 'drop_block' } } : {}) } } : {}),
      ...(effort !== 'default' && !/haiku-4/.test(request.model) ? { output_config: { effort } } : {}),
    },
  };
}

export async function completeClaude(request: CompletionRequest, fetcher: FetchLike, web = false): Promise<Completion> {
  const { body, bound } = claudeBody(request);
  const response = await send('Claude', fetcher, `${BASE}/messages`, {
    method: 'POST',
    headers: { ...headers(request.apiKey, web), ...(bound ? { 'anthropic-beta': 'thinking-binding-controls-2026-08-01' } : {}) },
    body: JSON.stringify(body),
    signal: request.signal,
  });
  const blocks: any[] = [];
  const json: string[] = [];
  const usage: Usage = { input: 0, cacheRead: 0, cacheWrite: 0, output: 0 };
  let stop: string | null = null;
  const count = (u: any) => {
    if (!u) return;
    usage.input = u.input_tokens ?? usage.input;
    usage.cacheRead = u.cache_read_input_tokens ?? usage.cacheRead;
    usage.cacheWrite = u.cache_creation_input_tokens ?? usage.cacheWrite;
    usage.output = u.output_tokens ?? usage.output;
  };
  for await (const data of sseData(response.body, request.signal)) {
    const event = JSON.parse(data);
    if (event.type === 'message_start') count(event.message?.usage);
    else if (event.type === 'content_block_start') {
      blocks[event.index] = { ...event.content_block };
      json[event.index] = '';
    } else if (event.type === 'content_block_delta') {
      const block = blocks[event.index];
      const delta = event.delta;
      if (delta.type === 'text_delta') {
        block.text += delta.text;
        request.onText(delta.text);
      } else if (delta.type === 'input_json_delta') json[event.index] += delta.partial_json;
      else if (delta.type === 'thinking_delta') block.thinking = (block.thinking ?? '') + delta.thinking;
      else if (delta.type === 'signature_delta') block.signature = (block.signature ?? '') + delta.signature;
    } else if (event.type === 'message_delta') {
      stop = event.delta?.stop_reason ?? stop;
      count(event.usage);
    } else if (event.type === 'error') {
      throw new AppError(`Claude: ${event.error?.message ?? 'something went wrong.'}`, { status: event.error?.type === 'overloaded_error' ? 529 : 500 });
    }
  }
  if (request.signal.aborted) throw new Error('aborted');
  if (!stop) throw new AppError('The connection to Claude was lost.');
  if (stop === 'refusal') throw new AppError('Claude declined this request.');
  const toolCalls: ToolCall[] = [];
  blocks.forEach((block, index) => {
    if (block?.type !== 'tool_use') return;
    const { args, invalid } = parseArgs(json[index]);
    block.input = args;
    toolCalls.push({ id: block.id, name: block.name, args, ...(invalid ? { invalid } : {}) });
  });
  const kept = blocks.filter((block) => block && !(block.type === 'text' && !block.text));
  const text = kept.filter((b) => b.type === 'text').map((b) => b.text).join('\n\n');
  if (stop !== 'tool_use') {
    // An unfinished tool call must not run, and cannot be sent back without a result.
    if (toolCalls.length || stop === 'max_tokens') return { text: text + TOO_LONG, toolCalls: [], usage };
    return { text, toolCalls: [], raw: kept, usage };
  }
  return { text, toolCalls, raw: kept, usage };
}

export async function claudeModels(apiKey: string, fetcher: FetchLike, web = false): Promise<string[]> {
  const response = await send('Claude', fetcher, `${BASE}/models?limit=100`, { headers: headers(apiKey, web) });
  return ((await response.json()).data ?? []).map((model: any) => model.id);
}
