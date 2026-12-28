import assert from 'node:assert/strict';
import { test } from 'node:test';
import { person } from '../../osoba.ts';
import { runTurn } from '../core/agent.ts';
import { hello, personalPrompt, toRemember } from '../core/personal.ts';
import { claudeBody } from '../core/providers/claude.ts';
import { completeGemini } from '../core/providers/gemini.ts';
import { completeOllama } from '../core/providers/ollama.ts';
import { completeOpenAI } from '../core/providers/openai.ts';
import { TOOLS } from '../core/tools.ts';
import type { CompletionRequest, Message } from '../core/types.ts';
import { workspace } from './helpers.ts';

const plain = (model: string, extra: Partial<CompletionRequest> = {}): CompletionRequest => ({
  apiKey: 'KEY', model, effort: 'default', system: 'sys', messages: [{ role: 'user', text: 'hi', display: 'hi' }], tools: [], signal: new AbortController().signal, onText: () => {}, ...extra,
});

test('remember: English and Serbian, but not questions', () => {
  assert.equal(toRemember('Remember that I use Python'), 'I use Python');
  assert.equal(toRemember('zapamti da koristim Python'), 'koristim Python');
  assert.equal(toRemember('Zapamti: volim kratke odgovore'), 'volim kratke odgovore');
  assert.equal(toRemember('Remember when we fixed this?'), null);
  assert.equal(toRemember('I cannot remember this'), null);
  assert.equal(toRemember('zapamti'), null);
});

test('personal prompt: only what was filled in', () => {
  assert.equal(personalPrompt({ name: ' ', about: '', memory: [] }), '');
  const text = personalPrompt({ name: 'Ana', about: 'I like tea.', memory: ['uses Python'] });
  assert.match(text, /name is Ana/);
  assert.match(text, /- uses Python/);
  assert.equal(hello(20, 'Ana'), 'Good evening, Ana');
  assert.equal(hello(9, ''), 'Good morning');
});

test('your day: today and tomorrow, without finished to-dos', () => {
  const now = new Date(2026, 11, 28, 13, 0);
  const at = (day: number, hour: number) => new Date(2026, 11, day, hour).getTime();
  const p = person(' Ana ', 'Beograd', null, [
    { id: '1', title: 'Trening', start: at(28, 18), end: at(28, 19), allDay: false }, { id: '2', title: 'Doručak', start: at(28, 8), end: at(28, 9), allDay: false },
  ], [{ id: 'a', title: 'Kupi hleb', date: '2026-12-29', done: false }, { id: 'b', title: 'Gotovo', date: '2026-12-28', done: true }], now);
  assert.equal(p.name, 'Ana');
  assert.equal(p.next, 'Trening');
  assert.match(p.day, /Today, plans: .*18:00 Trening/);
  assert.match(p.day, /Tomorrow, plans: Kupi hleb/);
  assert.ok(!p.day.includes('Gotovo'));
  assert.match(person('', 'Beograd', null, null, [], now).day, /not connected/);
});

test('without a project: no tools, and the quickest setting', async () => {
  const quick = claudeBody(plain('claude-sonnet-5-6')).body as any;
  assert.ok(!('tools' in quick));
  assert.equal(quick.output_config.effort, 'low');
  assert.equal((claudeBody(plain('claude-sonnet-5-6', { effort: 'high' })).body as any).output_config.effort, 'high');
  assert.equal((claudeBody(plain('claude-sonnet-5-6', { tools: TOOLS })).body as any).output_config, undefined);
  assert.equal((claudeBody(plain('claude-sonnet-4-5')).body as any).output_config, undefined);

  const sent = async (run: (fetcher: any) => Promise<unknown>) => {
    let body: any;
    await run(async (_: string, init: any) => ((body = JSON.parse(init.body)), new Response('', { status: 400 }))).catch(() => {});
    return body;
  };
  const gpt = await sent((f) => completeOpenAI(plain('gpt-5.4'), f));
  assert.ok(!('tools' in gpt));
  assert.equal(gpt.reasoning.effort, 'low');
  assert.equal((await sent((f) => completeOpenAI(plain('gpt-4o'), f))).reasoning, undefined);
  const gemini = await sent((f) => completeGemini(plain('gemini-3.5-flash'), f));
  assert.ok(!('tools' in gemini));
  assert.equal(gemini.generationConfig.thinkingConfig.thinkingLevel, 'low');
  const pc = await sent((f) => completeOllama(plain('m', { apiKey: 'http://192.168.1.2:11434' }), f));
  assert.ok(!('tools' in pc));
  assert.equal(pc.think, false);
  assert.equal(pc.messages[0].content, 'sys');
});

test('a plain turn sends no tools', async () => {
  const messages: Message[] = [{ role: 'user', text: 'hi', display: 'hi' }];
  let tools: unknown;
  await runTurn({
    provider: 'claude', model: 'm', apiKey: 'k', effort: 'default', system: 's', plain: true, workspace: workspace({}), signal: new AbortController().signal, fetcher: fetch,
    completer: async (_, request) => ((tools = request.tools), { text: 'hello', toolCalls: [], usage: { input: 1, cacheRead: 0, cacheWrite: 0, output: 1 } }),
  }, {
    messages: () => messages, append: (m) => void messages.push(m), setResults: () => {}, onText: () => {}, onStatus: () => {}, onApplied: () => {}, approve: async () => ({ action: 'apply' }),
  });
  assert.deepEqual(tools, []);
  assert.equal(messages.length, 2);
});
