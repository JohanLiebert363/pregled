import { changeSummary, diffStats } from './diff.ts';
import { complete } from './providers/index.ts';
import { CHANGE_TOOLS, TOOLS } from './tools.ts';
import {
  AppError, ToolError,
  type AssistantMessage, type Change, type Completion, type Effort, type FetchLike, type Message, type ProviderId, type ToolCall, type ToolResult,
} from './types.ts';
import type { Workspace } from './workspace.ts';

export type Decision = { action: 'apply' } | { action: 'skip'; note?: string };

export interface TurnHost {
  messages(): Message[];
  append(message: Message): void;
  /** Replace the results of the last message, which is a tool message. */
  setResults(results: ToolResult[]): void;
  onText(text: string): void;
  onStatus(status: string): void;
  /** Rejects when the person stops the turn. */
  approve(change: Change): Promise<Decision>;
  onApplied(): void;
}

export interface TurnOptions {
  provider: ProviderId;
  model: string;
  apiKey: string;
  effort: Effort;
  /** For Ollama: how many tokens fit in the PC's memory. */
  context?: number;
  system: string;
  workspace: Workspace;
  /** A chat without a project: no files, so no tools. */
  plain?: boolean;
  signal: AbortSignal;
  fetcher: FetchLike;
  web?: boolean;
  /** Tests pass their own. */
  completer?: typeof complete;
  sleep?: (ms: number) => Promise<void>;
}

export const MAX_STEPS = 25;
const MAX_CONTEXT_TOKENS = 120_000;
const MAX_WAIT_SECONDS = 60;
const NOT_RUN = 'Not run: this was interrupted.';

const size = (message: Message) => JSON.stringify(message.role === 'assistant' ? (message.raw ?? [message.text, message.toolCalls]) : message.role === 'user' ? message.text : message.results.map((r) => r.content)).length / 4;

/** Leave out the oldest turns when a chat gets too long. Cuts well below the limit, so the start does not move every time. */
export function fitContext(messages: Message[], limit = MAX_CONTEXT_TOKENS): Message[] {
  const sizes = messages.map(size);
  let total = 0;
  let from = 0;
  messages.forEach((_, index) => {
    total += sizes[index];
    if (total <= limit) return;
    let next = from;
    let remaining = total;
    while (remaining > limit * 0.6) {
      let end = next + 1;
      while (end <= index && messages[end].role !== 'user') end++;
      if (end > index) break;
      for (let k = next; k < end; k++) remaining -= sizes[k];
      next = end;
    }
    from = next;
    total = remaining;
  });
  return messages.slice(from);
}

function sleepFor(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const stop = () => {
      clearTimeout(timer);
      reject(new Error('aborted'));
    };
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', stop);
      resolve();
    }, ms);
    if (signal.aborted) stop();
    else signal.addEventListener('abort', stop, { once: true });
  });
}

async function request(options: TurnOptions, host: TurnHost): Promise<Completion> {
  const run = options.completer ?? complete;
  const sleep = options.sleep ?? ((ms: number) => sleepFor(ms, options.signal));
  for (let attempt = 0; ; attempt++) {
    let started = false;
    try {
      return await run(options.provider, {
        apiKey: options.apiKey,
        model: options.model,
        effort: options.effort,
        system: options.system,
        messages: fitContext(host.messages(), options.context ? options.context * 0.5 : undefined),
        context: options.context,
        tools: options.plain ? [] : TOOLS,
        signal: options.signal,
        onText: (delta) => {
          started = true;
          host.onText(delta);
        },
      }, options.fetcher, options.web);
    } catch (error) {
      const status = error instanceof AppError ? error.status : undefined;
      const wait = (error as AppError).retryAfter ?? 2 ** attempt * 3;
      const temporary = status === 429 || (status !== undefined && status >= 500);
      const hopeless = /quota|billing|credit|per day|daily|memory/i.test((error as Error).message);
      if (options.signal.aborted || started || !temporary || hopeless || attempt >= 2 || wait > MAX_WAIT_SECONDS) throw error;
      for (let left = Math.ceil(wait); left > 0; left--) {
        host.onStatus(status === 429 ? `Limit reached. Trying again in ${left}s` : `The AI is busy. Trying again in ${left}s`);
        await sleep(1000);
      }
      host.onStatus('Thinking');
    }
  }
}

function label(call: ToolCall): string {
  const path = typeof call.args.path === 'string' ? call.args.path : '';
  switch (call.name) {
    case 'list_files': return `Listed ${path && path !== '.' ? path : 'files'}`;
    case 'read_file': return `Read ${path}`;
    case 'search_files': return `Searched for ${String(call.args.pattern ?? '')}`;
    default: return `${call.name} ${path}`.trim();
  }
}

async function runTool(call: ToolCall, options: TurnOptions, host: TurnHost, show: (result: ToolResult) => void): Promise<ToolResult> {
  const base = { id: call.id, name: call.name, label: label(call) };
  const { workspace, signal } = options;
  let result: ToolResult | undefined;
  try {
    if (call.invalid) throw new ToolError('The arguments were not valid JSON. Send the call again.');
    if (call.name === 'list_files') return { ...base, content: workspace.listFiles(call.args) };
    if (call.name === 'read_file') {
      host.onStatus(`Reading ${String(call.args.path ?? '')}`);
      return { ...base, content: await workspace.readFile(call.args, signal) };
    }
    if (call.name === 'search_files') {
      host.onStatus('Searching files');
      return { ...base, content: await workspace.searchFiles(call.args, signal) };
    }
    if (!CHANGE_TOOLS.has(call.name)) throw new ToolError(`There is no tool called ${call.name}.`);
    const change = await workspace.prepare(call.name, call.args, signal);
    const { added, removed } = diffStats(change);
    result = { ...base, label: change.path, change, status: 'pending', content: NOT_RUN };
    show(result);
    host.onStatus(`Waiting for you: ${change.path} +${added} -${removed}`);
    const decision = await host.approve(change);
    if (decision.action === 'skip') {
      return { ...result, status: 'skipped', content: `The user skipped this change. ${decision.note ? `They said: ${decision.note}` : 'Do not try it again. Ask what they want instead.'}` };
    }
    await workspace.apply(change);
    host.onApplied();
    return { ...result, status: 'applied', content: `${changeSummary(change)}. The user applied it.` };
  } catch (error) {
    if (signal.aborted) throw error;
    if (!(error instanceof ToolError) && !(error instanceof AppError)) throw error;
    return { ...(result ?? base), ...(result ? { status: 'skipped' as const } : {}), content: error.message, isError: true };
  }
}

/** Send the conversation, run the tools the AI asks for, and repeat until it has nothing left to do. */
export async function runTurn(options: TurnOptions, host: TurnHost): Promise<void> {
  for (let step = 0; step < MAX_STEPS; step++) {
    host.onStatus('Thinking');
    const reply = await request(options, host);
    if (!reply.text.trim() && !reply.toolCalls.length) throw new AppError('The AI sent an empty reply. Try again.');
    const message: AssistantMessage = {
      role: 'assistant', text: reply.text, toolCalls: reply.toolCalls, provider: options.provider, model: options.model, raw: reply.raw, usage: reply.usage,
    };
    host.append(message);
    if (!reply.toolCalls.length) return;
    // Every call gets an answer from the start, so the chat stays valid if the app is closed half way.
    const results: ToolResult[] = reply.toolCalls.map((call) => ({ id: call.id, name: call.name, label: label(call), content: NOT_RUN, isError: true }));
    host.append({ role: 'tool', results: [...results] });
    for (let i = 0; i < reply.toolCalls.length; i++) {
      if (options.signal.aborted) throw new Error('aborted');
      const show = (result: ToolResult) => {
        results[i] = result;
        host.setResults([...results]);
      };
      show(await runTool(reply.toolCalls[i], options, host, show));
    }
  }
  throw new AppError(`Paused after ${MAX_STEPS} steps. Send "continue" to go on.`);
}
