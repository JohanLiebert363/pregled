import assert from 'node:assert/strict';
import { test } from 'node:test';
import { callsInText, checkFit, completeOllama, describeFit, ollamaMessages, ollamaModels, pcAddress } from '../core/providers/ollama.ts';
import { TOOLS } from '../core/tools.ts';
import type { CompletionRequest, Message } from '../core/types.ts';

const names = new Set(TOOLS.map((tool) => tool.name));
const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status });
const lines = (...events: unknown[]) => new Response(events.map((e) => JSON.stringify(e)).join('\n') + '\n');
const request = (extra: Partial<CompletionRequest> = {}): CompletionRequest => ({
  apiKey: 'http://192.168.1.20:11434', model: 'm', effort: 'default', system: 'sys', messages: [{ role: 'user', text: 'hi', display: 'hi' }],
  tools: TOOLS, signal: new AbortController().signal, onText: () => {}, context: 16_384, ...extra,
});

test('pc address: only private networks without encryption', () => {
  assert.equal(pcAddress(' 192.168.1.20 '), 'http://192.168.1.20:11434');
  assert.equal(pcAddress('http://10.0.0.5:8080/'), 'http://10.0.0.5:8080');
  assert.equal(pcAddress('my-pc.local'), 'http://my-pc.local:11434');
  assert.equal(pcAddress('100.100.1.2'), 'http://100.100.1.2:11434');
  assert.equal(pcAddress('https://ai.example.com'), 'https://ai.example.com');
  for (const bad of ['8.8.8.8', 'http://example.com', '172.32.0.1', '192.168.1', '192.168.1.999', '10.0.0.1.evil.com', 'http://a@10.0.0.1', '10.0.0.1/path', '']) assert.throws(() => pcAddress(bad), undefined, bad);
  assert.throws(() => pcAddress('localhost'), /the phone itself/);
  assert.equal(pcAddress('localhost', true), 'http://localhost:11434');
});

test('models: only local ones that can use tools', async () => {
  const models = [
    { name: 'good:7b', capabilities: ['completion', 'tools'] }, { name: 'chat:7b', capabilities: ['completion'] },
    { name: 'big:cloud', capabilities: ['tools'] }, { name: 'far', remote_host: 'https://ollama.com', capabilities: ['tools'] },
    { name: 'old:1b' }, { name: 'nomic-embed-text' },
  ];
  assert.deepEqual(await ollamaModels('http://pc', async () => json({ models })), ['good:7b', 'old:1b']);
  await assert.rejects(ollamaModels('http://pc', async () => { throw new TypeError('network'); }), /same Wi-Fi/);
});

/** A PC where a model takes `base` + context bytes and the graphics card holds `gpu` of them. */
function pc(options: { base: number; gpu: number; ram: number; longest?: number }) {
  const tried: number[] = [];
  let loaded = 0;
  const fetcher = async (url: string, init?: any) => {
    if (url.endsWith('/api/show')) return json({ model_info: { 'x.context_length': options.longest ?? 100_000 } });
    if (url.endsWith('/api/ps')) return json({ models: [{ name: 'm', size: loaded, size_vram: Math.min(loaded, options.gpu) }] });
    const context = JSON.parse(init.body).options.num_ctx;
    tried.push(context);
    const need = options.base + context;
    if (need > options.gpu + options.ram) return json({ error: 'model requires more system memory (9.0 GiB) than is available (2.0 GiB)' }, 500);
    loaded = need;
    return json({ done: true });
  };
  return { fetcher, tried };
}

test('memory: takes the longest context that stays on the graphics card', async () => {
  const roomy = pc({ base: 10_000, gpu: 50_000, ram: 0 });
  assert.deepEqual(await checkFit('http://pc', 'm', roomy.fetcher), { kind: 'gpu', context: 32_768, bytes: 42_768, share: 1 });
  assert.deepEqual(roomy.tried, [32_768]);
  assert.equal((await checkFit('http://pc', 'm', pc({ base: 10_000, gpu: 30_000, ram: 0 }).fetcher)).context, 16_384);
  assert.equal((await checkFit('http://pc', 'm', pc({ base: 10_000, gpu: 50_000, ram: 0, longest: 4_096 }).fetcher)).context, 4_096);
});

test('memory: says when it is slow and when it does not fit', async () => {
  const partly = await checkFit('http://pc', 'm', pc({ base: 11_808, gpu: 10_000, ram: 99_999 }).fetcher);
  assert.deepEqual([partly.kind, partly.context, partly.share], ['partly', 8_192, 0.5]);
  assert.match(describeFit(partly), /slow.*only 50%/);
  assert.equal((await checkFit('http://pc', 'm', pc({ base: 10_000, gpu: 0, ram: 99_999 }).fetcher)).kind, 'cpu');
  const none = await checkFit('http://pc', 'm', pc({ base: 90_000, gpu: 10_000, ram: 10_000 }).fetcher);
  assert.equal(none.kind, 'no');
  assert.match(describeFit(none), /not have enough/);
  await assert.rejects(checkFit('http://pc', 'gone', async () => json({ error: "model 'gone' not found" }, 404)), /not found/);
});

test('tool calls written as text are found', () => {
  const fenced = callsInText('Run:\n```json\n{"name": "read_file", "arguments": {"path": "a{b}.ts"}}\n```', names);
  assert.deepEqual(fenced, { text: 'Run:', calls: [{ name: 'read_file', args: { path: 'a{b}.ts' } }] });
  assert.deepEqual(callsInText('<tool_call>\n{"name":"list_files"}\n</tool_call>', names), { text: '', calls: [{ name: 'list_files', args: {} }] });
  const loose = callsInText('{"name":"write_file","arguments":{"path":"a","content":"x\n\t\\"y\\""}}', names);
  assert.deepEqual(loose.calls[0].args, { path: 'a', content: 'x\n\t"y"' });
  for (const plain of ['{"name":"shop"}', 'if (a) { b }', '{"name":"read_file","arguments":', 'no json']) assert.deepEqual(callsInText(plain, names), { text: plain, calls: [] });
});

test('a change guessed before its file was read is left out', () => {
  const { calls } = callsInText('{"name":"read_file","arguments":{"path":"a"}} {"name":"edit_file","arguments":{"path":"a","old_text":"x","new_text":"y"}}', names);
  assert.deepEqual(calls.map((c) => c.name), ['read_file']);
});

test('chat: streams text, tool calls and usage', async () => {
  let sent: any;
  const seen: string[] = [];
  const out = await completeOllama(request({ onText: (t) => seen.push(t) }), async (url, init) => {
    sent = { url, body: JSON.parse(init.body) };
    return lines({ message: { content: 'Zdravo ' } }, { message: { content: 'š', tool_calls: [{ function: { name: 'read_file', arguments: { path: 'a' } } }] } }, { done: true, done_reason: 'stop', prompt_eval_count: 9, eval_count: 3 });
  });
  assert.equal(seen.join(''), 'Zdravo š');
  assert.deepEqual(out, { text: 'Zdravo š', toolCalls: [{ id: 'pc_1_0', name: 'read_file', args: { path: 'a' } }], usage: { input: 9, cacheRead: 0, cacheWrite: 0, output: 3 } });
  assert.equal(sent.url, 'http://192.168.1.20:11434/api/chat');
  assert.equal(sent.body.options.num_ctx, 16_384);
});

test('chat: cut off, lost and failed replies never run a tool', async () => {
  const call = { message: { content: '', tool_calls: [{ function: { name: 'delete_file', arguments: { path: 'a' } } }] } };
  assert.deepEqual((await completeOllama(request(), async () => lines(call, { done: true, done_reason: 'length' }))).toolCalls, []);
  await assert.rejects(completeOllama(request(), async () => lines(call)), /connection to your PC was lost/);
  await assert.rejects(completeOllama(request(), async () => lines(call, { error: 'boom' })), /boom/);
});

test('chat: old results make room for new ones, and calls are sent without text', () => {
  const step = (id: string, size: number): Message[] => [
    { role: 'assistant', text: 'Run:', toolCalls: [{ id, name: 'read_file', args: { path: id } }], provider: 'ollama', model: 'm' },
    { role: 'tool', results: [{ id, name: 'read_file', content: id.repeat(size), label: '' }] },
  ];
  const out = ollamaMessages([{ role: 'user', text: 'q', display: 'q' }, ...step('a', 20_000), ...step('b', 20_000)], 8_192) as any[];
  assert.deepEqual(out.map((m) => m.role), ['user', 'assistant', 'tool', 'assistant', 'tool']);
  assert.equal(out[1].content, '');
  assert.deepEqual(out[1].tool_calls, [{ function: { name: 'read_file', arguments: { path: 'a' } } }]);
  assert.match(out[4].content, /^b+\n\.\.\. cut here/);
  assert.ok(out[2].content.length + out[4].content.length < 8_192 * 0.45 * 3.5 + 200);
});
