import { send, TOO_LONG } from '../http.ts';
import { streamLines } from '../sse.ts';
import { CHANGE_TOOLS } from '../tools.ts';
import { AppError, type Completion, type CompletionRequest, type FetchLike, type Message, type ToolCall } from '../types.ts';

const SERVICE = 'Ollama on your PC';
/** Loading a model takes much longer than answering, so it stays ready between messages. */
const KEEP_LOADED = '30m';
/** How much the AI can keep in mind, in tokens. More is better, but takes more memory. */
const CONTEXTS = [32_768, 16_384, 8_192];
export const DEFAULT_CONTEXT = 8_192;
const HINT = `

How to use the tools:
- You run the tools yourself. The user cannot run them, so never ask the user to call one or to paste a file.
- To run a tool, reply with only this JSON and nothing else:
{"name": "read_file", "arguments": {"path": "path/of/the/file"}}
- You then get the result and can run the next tool. Read a file before you edit it.
- Only edit_file and write_file change files. Code in your answer changes nothing.
- When the work is done, answer in plain words without JSON.`;

// ---- address --------------------------------------------------------------

/** Messages travel without encryption, so plain http is only for a home or private network. */
export function isPrivateHost(host: string): boolean {
  if (/^(localhost|[a-z0-9-]*[a-z][a-z0-9-]*|[a-z0-9-]+\.local)$/i.test(host)) return true;
  const parts = host.split('.').map(Number);
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) return false;
  const [a, b] = parts;
  return a === 10 || a === 127 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31) || (a === 100 && b >= 64 && b <= 127);
}

export function pcAddress(value: string, web = false): string {
  const match = /^(?:(https?):\/\/)?([a-z0-9.-]+)(?::(\d{1,5}))?\/?$/i.exec(value.trim());
  if (!match) throw new AppError('That does not look like an address. It should look like 192.168.1.20.');
  const scheme = (match[1] ?? 'http').toLowerCase();
  const host = match[2].toLowerCase();
  if (!web && (host === 'localhost' || host.startsWith('127.'))) throw new AppError('That address means the phone itself. Use the address of your PC, like 192.168.1.20.');
  if (scheme === 'http' && !isPrivateHost(host)) throw new AppError('Use an address on your own network, like 192.168.1.20. Your code would travel over the internet without encryption.');
  return `${scheme}://${host}${match[3] ? `:${match[3]}` : scheme === 'http' ? ':11434' : ''}`;
}

async function call(fetcher: FetchLike, url: string, init: any = {}): Promise<any> {
  try {
    return await send(SERVICE, fetcher, url, init);
  } catch (error) {
    if (error instanceof AppError && error.status === undefined) {
      throw new AppError('Could not reach Ollama on your PC. Check that the PC is on and on the same Wi-Fi, and that "Expose Ollama to the network" is turned on in Ollama\'s settings.');
    }
    throw error;
  }
}
const post = (body: unknown, signal?: AbortSignal) => ({ method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal });

/** Models on the PC that can use tools. Ollama's cloud models are left out: they would send your code away. */
export async function ollamaModels(address: string, fetcher: FetchLike): Promise<string[]> {
  const { models = [] } = await (await call(fetcher, `${address}/api/tags`)).json();
  return models
    .filter((model: any) => !model.remote_host && !model.remote_model && !/[:-]cloud$/.test(model.name))
    .filter((model: any) => (Array.isArray(model.capabilities) ? model.capabilities.includes('tools') : !/embed/.test(model.name)))
    .map((model: any) => String(model.name));
}

// ---- memory ---------------------------------------------------------------

export interface Fit {
  /** gpu: all of it is on the graphics card. partly: some is in normal memory. cpu: none is on a graphics card. no: it does not fit. */
  kind: 'gpu' | 'partly' | 'cpu' | 'no';
  context: number;
  /** Memory in use, in bytes. */
  bytes: number;
  /** How much of it is on the graphics card, from 0 to 1. */
  share: number;
}

/**
 * Loads the model on the PC and looks at where it ended up. That beats guessing from its size: Ollama knows what else uses
 * the memory right now. Tries a long context first and settles for the longest one that stays on the graphics card.
 */
export async function checkFit(address: string, model: string, fetcher: FetchLike, signal?: AbortSignal): Promise<Fit> {
  const info = (await (await call(fetcher, `${address}/api/show`, post({ model }, signal))).json()).model_info ?? {};
  const longest = Number(Object.entries(info).find(([key]) => key.endsWith('.context_length'))?.[1]) || Infinity;
  let fit: Fit = { kind: 'no', context: 0, bytes: 0, share: 0 };
  for (const context of new Set(CONTEXTS.map((size) => Math.min(size, longest)))) {
    try {
      await (await call(fetcher, `${address}/api/generate`, post({ model, stream: false, keep_alive: KEEP_LOADED, options: { num_ctx: context } }, signal))).json();
    } catch (error) {
      if (error instanceof AppError && isMemoryError(error.message)) continue;
      throw error;
    }
    const { models = [] } = await (await call(fetcher, `${address}/api/ps`, { signal })).json();
    const loaded = models.find((item: any) => item.name === model || item.model === model);
    if (!loaded?.size) throw new AppError('Ollama did not say how much memory the model uses. Update Ollama on your PC and try again.');
    const share = Math.min(1, (loaded.size_vram ?? 0) / loaded.size);
    fit = { kind: share > 0.99 ? 'gpu' : share > 0 ? 'partly' : 'cpu', context, bytes: loaded.size, share };
    if (fit.kind === 'gpu') break;
  }
  return fit;
}

/** Loads the model before the first message, so the first answer does not have to wait for it. */
export async function warmUp(address: string, model: string, context: number, fetcher: FetchLike): Promise<void> {
  await (await call(fetcher, `${address}/api/generate`, post({ model, stream: false, keep_alive: KEEP_LOADED, options: { num_ctx: context } }))).json();
}

export const isMemoryError = (message: string) => /memory|allocate|runner process has terminated/i.test(message);

export function describeFit(fit: Fit): string {
  const size = `${(fit.bytes / 1024 ** 3).toFixed(1)} GB`;
  if (fit.kind === 'gpu') return `Fits. It uses ${size} and runs fully on the graphics card.`;
  if (fit.kind === 'partly') return `Fits, but it will be slow. It uses ${size} and only ${Math.round(fit.share * 100)}% fits on the graphics card.`;
  if (fit.kind === 'cpu') return `Fits, but it will be slow. It uses ${size} of normal memory and no graphics card.`;
  return 'Your PC does not have enough free memory for this model. Close some programs, or pick a smaller one.';
}

// ---- chat -----------------------------------------------------------------

/** Keeps the newest tool results whole and shortens or leaves out the ones that no longer fit. */
export function ollamaMessages(messages: Message[], context: number): unknown[] {
  let room = context * 0.45 * 3.5;
  const most = room * 0.7;
  const kept = new Map<string, string>();
  for (const message of [...messages].reverse()) {
    if (message.role !== 'tool') continue;
    for (const result of [...message.results].reverse()) {
      const text = result.isError ? `Error: ${result.content}` : result.content;
      const limit = Math.min(most, room);
      const short = text.length <= limit ? text : limit < 400 ? '(Left out to save space. Call the tool again if you need this.)' : `${text.slice(0, limit)}\n... cut here. Use start_line and end_line to read the rest.`;
      kept.set(result.id, short);
      room = Math.max(0, room - short.length);
    }
  }
  const out: unknown[] = [];
  for (const message of messages) {
    if (message.role === 'user') out.push({ role: 'user', content: message.text });
    else if (message.role === 'tool') for (const r of message.results) out.push({ role: 'tool', tool_name: r.name, content: kept.get(r.id) });
    else if (message.text.trim() || message.toolCalls.length) {
      out.push({
        role: 'assistant',
        // Many model templates drop the calls when there is text next to them. The AI then sees itself announce a tool, not
        // use it, and starts to copy that.
        content: message.toolCalls.length ? '' : message.text,
        ...(message.toolCalls.length ? { tool_calls: message.toolCalls.map((c) => ({ function: { name: c.name, arguments: c.args } })) } : {}),
      });
    }
  }
  return out;
}

/** The JSON object that starts at `from`. Small models often put real line breaks inside strings, which JSON does not allow. */
function objectAt(text: string, from: number): { value: any; end: number } | null {
  let depth = 0;
  let quoted = false;
  let json = '';
  for (let i = from; i < text.length; i++) {
    const char = text[i];
    if (quoted && char === '\\') {
      json += char + (text[++i] ?? '');
      continue;
    }
    if (char === '"') quoted = !quoted;
    json += quoted && char === '\n' ? '\\n' : quoted && char === '\r' ? '' : quoted && char === '\t' ? '\\t' : char;
    if (quoted) continue;
    if (char === '{') depth++;
    if (char === '}' && --depth === 0) {
      try {
        return { value: JSON.parse(json), end: i + 1 };
      } catch {
        return null;
      }
    }
  }
  return null;
}

/** Some local models write their tool calls as text instead of making them. */
export function callsInText(text: string, tools: Set<string>): { text: string; calls: { name: string; args: Record<string, unknown> }[] } {
  const calls: { name: string; args: Record<string, unknown> }[] = [];
  let rest = '';
  let at = 0;
  while (at < text.length) {
    const start = text.indexOf('{', at);
    if (start < 0) break;
    const found = objectAt(text, start);
    const args = found?.value.arguments ?? found?.value.parameters ?? {};
    if (found && tools.has(found.value.name) && typeof args === 'object' && !Array.isArray(args)) {
      calls.push({ name: found.value.name, args });
      rest += text.slice(at, start);
      at = found.end;
    } else {
      rest += text.slice(at, start + 1);
      at = start + 1;
    }
  }
  rest += text.slice(at);
  if (!calls.length) return { text, calls };
  // A change written in the same breath as the read it depends on is a guess.
  const reads = calls.filter((c) => !CHANGE_TOOLS.has(c.name));
  return { text: rest.replace(/<\/?tool_call>/g, '').replace(/```[a-z]*\s*```/g, '').trim(), calls: reads.length ? reads : calls };
}

export async function completeOllama(request: CompletionRequest, fetcher: FetchLike): Promise<Completion> {
  const context = request.context ?? DEFAULT_CONTEXT;
  const withTools = request.tools.length > 0;
  const response = await call(fetcher, `${request.apiKey}/api/chat`, post({
    model: request.model,
    stream: true,
    keep_alive: KEEP_LOADED,
    options: { num_ctx: context, num_predict: Math.floor(context / 4), temperature: 0.2 },
    // Without a project a quick answer matters more than a long thought that nobody sees.
    ...(withTools ? { tools: request.tools.map((t) => ({ type: 'function', function: t })) } : { think: false }),
    messages: [{ role: 'system', content: withTools ? request.system + HINT : request.system }, ...ollamaMessages(request.messages, context)],
  }, request.signal));
  let text = '';
  let end: any = null;
  const made: any[] = [];
  for await (const line of streamLines(response.body, request.signal)) {
    if (!line.trim()) continue;
    const event = JSON.parse(line);
    if (event.error) throw new AppError(`${SERVICE}: ${event.error}`, { status: 500 });
    if (event.message?.content) {
      text += event.message.content;
      request.onText(event.message.content);
    }
    if (event.message?.tool_calls) made.push(...event.message.tool_calls);
    if (event.done) end = event;
  }
  if (request.signal.aborted) throw new Error('aborted');
  if (!end) throw new AppError('The connection to your PC was lost.');
  const usage = { input: end.prompt_eval_count ?? 0, cacheRead: 0, cacheWrite: 0, output: end.eval_count ?? 0 };
  if (end.done_reason === 'length') return { text: text + TOO_LONG, toolCalls: [], usage };
  let calls = made.map((item) => ({ name: String(item.function?.name), args: item.function?.arguments ?? {} }));
  if (!calls.length) ({ text, calls } = callsInText(text, new Set(request.tools.map((t) => t.name))));
  const toolCalls: ToolCall[] = calls.map((c, index) => ({ id: `pc_${request.messages.length}_${index}`, ...c }));
  return { text, toolCalls, usage };
}
