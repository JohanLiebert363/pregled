import assert from 'node:assert/strict';
import { test } from 'node:test';
import { completePhone, phoneError, phoneTurns, setPhone, type PhoneAI } from '../core/providers/phone.ts';
import { TOOLS } from '../core/tools.ts';
import type { CompletionRequest, Message } from '../core/types.ts';

const user = (text: string): Message => ({ role: 'user', text, display: text });
const model = (text: string): Message => ({ role: 'assistant', text, toolCalls: [], provider: 'phone', model: 'Gemini Nano' });
const request = (extra: Partial<CompletionRequest> = {}): CompletionRequest => ({
  apiKey: 'on', model: 'Gemini Nano', effort: 'default', system: 'sys', messages: [user('hi')], tools: [], signal: new AbortController().signal, onText: () => {}, ...extra,
});
const fake = (ask: PhoneAI['ask']): PhoneAI => ({ status: async () => 'ready', prepare: async () => {}, warm: async () => {}, ask });

test('phone AI: turns start with the user and alternate', () => {
  assert.deepEqual(phoneTurns([model('old'), user('a'), user('b'), model(''), model('c'), user('d')]), [
    { role: 'user', text: 'a\n\nb' }, { role: 'model', text: 'c' }, { role: 'user', text: 'd' },
  ]);
});

test('phone AI: streams, marks cut replies, and refuses projects', async () => {
  const seen: string[] = [];
  setPhone(fake(async ({ onText, system }) => { assert.equal(system.length, 2400); onText('He'); onText('y'); return { text: 'Hey', cut: true }; }));
  const reply = await completePhone(request({ system: 'x'.repeat(9000), onText: (t) => seen.push(t) }));
  assert.deepEqual(seen, ['He', 'y']);
  assert.match(reply.text, /^Hey[\s\S]*cut off/);
  await assert.rejects(completePhone(request({ tools: TOOLS })), /too small to work on projects/);
  setPhone(null);
  await assert.rejects(completePhone(request()), /no built-in AI/);
});

test('phone AI: errors in plain words, and busy is tried again', async () => {
  setPhone(fake(async () => { throw Object.assign(new Error('x'), { code: 'LARGE' }); }));
  await assert.rejects(completePhone(request()), /too long for the AI on this phone/);
  assert.equal(phoneError({ code: 'BUSY' }).status, 429);
  const stopped = new AbortController();
  setPhone(fake(async () => { stopped.abort(); return { text: '', cut: false }; }));
  await assert.rejects(completePhone(request({ signal: stopped.signal })), /aborted/);
  setPhone(null);
});
