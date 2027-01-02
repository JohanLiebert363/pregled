import assert from 'node:assert/strict';
import { test } from 'node:test';
import { claudeBody, claudeMessages, completeClaude } from '../core/providers/claude.ts';
import { completeGemini, geminiContents } from '../core/providers/gemini.ts';
import { completeOpenAI, openaiInput } from '../core/providers/openai.ts';
import { costOf } from '../core/providers/index.ts';
import { TOOLS } from '../core/tools.ts';
import type { CompletionRequest, Message } from '../core/types.ts';
import { stream } from './helpers.ts';

const request = (model: string, seen: string[] = [], signal = new AbortController().signal): CompletionRequest => ({
  apiKey: 'KEY', model, effort: 'default', system: 'sys', messages: [{ role: 'user', text: 'hi', display: 'hi' }], tools: TOOLS, signal, onText: (t) => seen.push(t),
});
const history: Message[] = [
  { role: 'user', text: 'q', display: 'q' },
  { role: 'assistant', text: '', toolCalls: [{ id: 'c1', name: 'read_file', args: { path: 'a' } }], provider: 'openai', model: 'gpt-4o', raw: [] },
  { role: 'tool', results: [{ id: 'c1', name: 'read_file', content: 'bad', isError: true, label: '' }] },
];

const claudeEvents = (stop: string) => [
  { type: 'message_start', message: { usage: { input_tokens: 10, cache_read_input_tokens: 5, cache_creation_input_tokens: 2, output_tokens: 1 } } },
  { type: 'content_block_start', index: 0, content_block: { type: 'thinking', thinking: '', signature: '' } },
  { type: 'content_block_delta', index: 0, delta: { type: 'signature_delta', signature: 'SIG' } },
  { type: 'content_block_start', index: 1, content_block: { type: 'text', text: '' } },
  { type: 'content_block_delta', index: 1, delta: { type: 'text_delta', text: 'Zdravo š' } },
  { type: 'ping' },
  { type: 'content_block_start', index: 2, content_block: { type: 'tool_use', id: 't1', name: 'read_file', input: {} } },
  { type: 'content_block_delta', index: 2, delta: { type: 'input_json_delta', partial_json: '{"path":' } },
  { type: 'content_block_delta', index: 2, delta: { type: 'input_json_delta', partial_json: '"a.ts"}' } },
  { type: 'message_delta', delta: { stop_reason: stop }, usage: { output_tokens: 20 } },
  { type: 'message_stop' },
];

test('claude: text, thinking and tool calls', async () => {
  const seen: string[] = [];
  let sent: any;
  const out = await completeClaude(request('claude-sonnet-5-6', seen), async (url, init) => ((sent = { url, init }), stream(claudeEvents('tool_use'))));
  assert.equal(seen.join(''), 'Zdravo š');
  assert.deepEqual(out.toolCalls, [{ id: 't1', name: 'read_file', args: { path: 'a.ts' } }]);
  assert.deepEqual(out.raw, [
    { type: 'thinking', thinking: '', signature: 'SIG' }, { type: 'text', text: 'Zdravo š' },
    { type: 'tool_use', id: 't1', name: 'read_file', input: { path: 'a.ts' } },
  ]);
  assert.deepEqual(out.usage, { input: 10, cacheRead: 5, cacheWrite: 2, output: 20 });
  assert.equal(sent.init.headers['x-api-key'], 'KEY');
  assert.ok(!sent.init.body.includes('KEY') && !sent.url.includes('KEY'));
  assert.ok(!('anthropic-dangerous-direct-browser-access' in sent.init.headers));
});

test('claude: a reply that was cut off never runs its tool', async () => {
  const out = await completeClaude(request('claude-sonnet-5-6'), async () => stream(claudeEvents('max_tokens')));
  assert.deepEqual(out.toolCalls, []);
  assert.equal(out.raw, undefined);
});

test('claude: a lost connection is an error, not a short answer', async () => {
  await assert.rejects(completeClaude(request('claude-sonnet-5-6'), async () => stream(claudeEvents('tool_use').slice(0, 5))), /connection to Claude was lost/);
});

test('claude: settings follow the model', () => {
  assert.ok(claudeBody(request('claude-sonnet-5-6')).bound);
  assert.equal((claudeBody(request('claude-haiku-4-5')).body as any).thinking, undefined);
  assert.equal((claudeBody({ ...request('claude-opus-5-6'), effort: 'high' }).body as any).output_config.effort, 'high');
});

test('openai: text, tool calls and usage', async () => {
  const seen: string[] = [];
  let body: any;
  const events = [
    { type: 'response.output_text.delta', delta: 'Hel' }, { type: 'response.output_text.delta', delta: 'lo' },
    { type: 'response.completed', response: {
      status: 'completed', usage: { input_tokens: 10, input_tokens_details: { cached_tokens: 4 }, output_tokens: 3 },
      output: [{ type: 'reasoning', id: 'r', summary: [], encrypted_content: 'E' }, { type: 'function_call', call_id: 'c', name: 'read_file', arguments: '{oops' }],
    } },
  ];
  const out = await completeOpenAI(request('gpt-5', seen), async (_url, init) => ((body = JSON.parse(init.body)), stream(events)));
  assert.equal(out.text, 'Hello');
  assert.equal(seen.join(''), 'Hello');
  assert.deepEqual(out.toolCalls, [{ id: 'c', name: 'read_file', args: {}, invalid: true }]);
  assert.deepEqual(out.usage, { input: 6, cacheRead: 4, cacheWrite: 0, output: 3 });
  assert.equal(body.store, false);
  assert.deepEqual(body.include, ['reasoning.encrypted_content']);
});

test('gemini: text, thoughts and tool calls', async () => {
  const seen: string[] = [];
  const out = await completeGemini(request('gemini-3.5-flash', seen), async () => stream([
    { candidates: [{ content: { parts: [{ text: 'hmm', thought: true }, { text: 'Hi ' }] } }] },
    { candidates: [{ content: { parts: [{ text: 'there' }, { functionCall: { name: 'list_files', args: {} }, thoughtSignature: 'S' }] }, finishReason: 'STOP' }], usageMetadata: { promptTokenCount: 9, candidatesTokenCount: 2, thoughtsTokenCount: 3 } },
  ]));
  assert.equal(out.text, 'Hi there');
  assert.equal(seen.join(''), 'Hi there');
  assert.equal(out.toolCalls[0].name, 'list_files');
  assert.equal((out.raw as any[]).at(-1).thoughtSignature, 'S');
  assert.deepEqual(out.usage, { input: 9, cacheRead: 0, cacheWrite: 0, output: 5 });
});

test('a chat can move from one AI to another', () => {
  assert.deepEqual(claudeMessages(history).slice(1), [
    { role: 'assistant', content: [{ type: 'tool_use', id: 'c1', name: 'read_file', input: { path: 'a' } }] },
    { role: 'user', content: [{ type: 'tool_result', tool_use_id: 'c1', content: 'bad', is_error: true }] },
  ]);
  assert.equal((geminiContents(history)[1] as any).parts[0].thoughtSignature, 'skip_thought_signature_validator');
  assert.deepEqual(openaiInput(history, 'gpt-4o').slice(1), [
    { type: 'function_call', call_id: 'c1', name: 'read_file', arguments: '{"path":"a"}' },
    { type: 'function_call_output', call_id: 'c1', output: 'Error: bad' },
  ]);
});

test('errors are readable and keep the wait time', async () => {
  const fail = (status: number, message: string, headers = {}) => async () => new Response(JSON.stringify({ error: { message } }), { status, headers });
  await assert.rejects(completeClaude(request('m'), fail(401, 'invalid x-api-key')), /did not accept your key/);
  await assert.rejects(completeGemini(request('m'), fail(429, 'Please retry in 12.5s')), (e: any) => e.status === 429 && e.retryAfter === 12.5);
  await assert.rejects(completeOpenAI(request('m'), async () => { throw new TypeError('x'); }), /Check your connection/);
});

test('cost', () => {
  const usage = { input: 1e6, cacheRead: 0, cacheWrite: 0, output: 1e6 };
  assert.equal(costOf('claude-sonnet-5-6', usage), 12);
  assert.equal(costOf('unknown', usage), null);
});
