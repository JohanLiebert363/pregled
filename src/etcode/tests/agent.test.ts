import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fitContext, MAX_STEPS, runTurn, type Decision, type TurnHost } from '../core/agent.ts';
import { AppError, type Completion, type Message } from '../core/types.ts';
import type { Workspace } from '../core/workspace.ts';
import { workspace } from './helpers.ts';

const usage = { input: 1, cacheRead: 0, cacheWrite: 0, output: 1 };
const say = (text: string): Completion => ({ text, toolCalls: [], usage });
const call = (name: string, args: Record<string, unknown>, id = 'c'): Completion => ({ text: '', toolCalls: [{ id, name, args }], usage });

function setup(w: Workspace, replies: (Completion | Error)[], decide: (n: number) => Promise<Decision>) {
  const messages: Message[] = [{ role: 'user', text: 'go', display: 'go' }];
  const abort = new AbortController();
  const waits: number[] = [];
  let asked = 0;
  const host: TurnHost = {
    messages: () => messages,
    append: (m) => void messages.push(m),
    setResults: (results) => void (messages[messages.length - 1] = { role: 'tool', results }),
    onText: () => {}, onStatus: () => {}, onApplied: () => {},
    approve: () => decide(asked++),
  };
  const run = () => runTurn({
    provider: 'claude', model: 'm', apiKey: 'k', effort: 'default', system: 's', workspace: w, signal: abort.signal, fetcher: fetch,
    sleep: async (ms) => void waits.push(ms),
    completer: async () => {
      const next = replies.length > 1 ? replies.shift()! : replies[0];
      if (next instanceof Error) throw next;
      return next;
    },
  }, host);
  return { messages, run, abort, waits, asked: () => asked };
}
const edit = call('edit_file', { path: 'a.ts', old_text: 'one', new_text: 'two' });

test('nothing changes before you apply', async () => {
  const w = workspace({ 'a.ts': 'one\n' });
  let seen: string | undefined;
  const t = setup(w, [edit, say('done')], async () => ((seen = await w.load('a.ts')), { action: 'apply' }));
  await t.run();
  assert.equal(seen, 'one\n');
  assert.equal(await w.load('a.ts'), 'two\n');
  const result = (t.messages[2] as any).results[0];
  assert.equal(result.status, 'applied');
  assert.match(result.content, /Edited a\.ts \(\+1 -1\)/);
});

test('a skipped change stays out, and the AI hears why', async () => {
  const w = workspace({ 'a.ts': 'one\n' });
  const t = setup(w, [edit, say('ok')], async () => ({ action: 'skip', note: 'use three' }));
  await t.run();
  assert.equal(await w.load('a.ts'), 'one\n');
  assert.match((t.messages[2] as any).results[0].content, /They said: use three/);
});

test('bad tool calls go back to the AI and never ask you', async () => {
  const w = workspace({ 'a.ts': 'one\n', '.env': 'S=1' });
  const t = setup(w, [
    call('read_file', { path: '.env' }), call('run_command', { command: 'rm -rf /' }),
    { text: '', toolCalls: [{ id: 'x', name: 'delete_file', args: {}, invalid: true }], usage }, say('ok'),
  ], async () => ({ action: 'apply' }));
  await t.run();
  const errors = t.messages.filter((m) => m.role === 'tool').map((m: any) => m.results[0]);
  assert.deepEqual(errors.map((r) => r.isError), [true, true, true]);
  assert.equal(t.asked(), 0);
});

test('stopping while a change waits leaves a valid chat and no change', async () => {
  const w = workspace({ 'a.ts': 'one\n' });
  const t = setup(w, [edit], async () => { t.abort.abort(); throw new Error('aborted'); });
  await assert.rejects(t.run());
  assert.equal(await w.load('a.ts'), 'one\n');
  assert.equal((t.messages.at(-1) as any).results.length, 1);
});

test('short limits are waited out, long and daily ones are not', async () => {
  const w = workspace({});
  const ok = setup(w, [new AppError('limit', { status: 429, retryAfter: 2 }), say('hi')], async () => ({ action: 'apply' }));
  await ok.run();
  assert.equal(ok.waits.length, 2);
  for (const error of [new AppError('limit', { status: 429, retryAfter: 900 }), new AppError('You exceeded your current quota', { status: 429 }), new AppError('bad key', { status: 401 })]) {
    const t = setup(w, [error], async () => ({ action: 'apply' }));
    await assert.rejects(t.run());
    assert.equal(t.waits.length, 0);
  }
});

test('an endless loop is stopped', async () => {
  const t = setup(workspace({ 'a.ts': 'x' }), [call('list_files', {})], async () => ({ action: 'apply' }));
  await assert.rejects(t.run(), new RegExp(`${MAX_STEPS} steps`));
});

test('long chats drop whole old turns', () => {
  const messages: Message[] = [];
  for (let i = 0; i < 10; i++) {
    messages.push({ role: 'user', text: String(i).repeat(400), display: '' }, { role: 'assistant', text: 'a'.repeat(400), toolCalls: [], provider: 'claude', model: 'm' });
    const kept = fitContext(messages, 1000);
    assert.equal(kept[0].role, 'user');
    assert.ok(kept.length >= 2);
  }
  assert.ok(fitContext(messages, 1000).length < messages.length);
  assert.equal(fitContext(messages).length, messages.length);
});
