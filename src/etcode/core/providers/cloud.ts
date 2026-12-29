import { AppError, type Completion, type CompletionRequest, type Message } from '../types.ts';

export interface CloudTurn { role: 'user' | 'assistant'; text: string }
/** The shared AI of Pregled. It runs on the Pregled server for people who are signed in, so they need no key. */
export type CloudAI = (request: { system: string; turns: CloudTurn[]; signal: AbortSignal; own: boolean; /** Gets each new piece of the reply. */ onText: (piece: string) => void }) => Promise<string>;
export const CLOUD_MODEL = 'Pregled AI';

let cloud: CloudAI | null = null;
let room = () => 11_000;
/** `chars` is what the server takes in one question on the person's plan. */
export const setCloud = (ai: CloudAI | null, chars: () => number = room) => { cloud = ai; room = chars; };

/** The newest messages that fit, oldest first. */
export function cloudTurns(messages: Message[], room: number): CloudTurn[] {
  const turns: CloudTurn[] = [];
  for (const message of [...messages].reverse()) {
    const text = message.role === 'tool' ? '' : message.text.trim();
    if (!text) continue;
    room -= text.length;
    if (room < 0) {
      if (turns.length) break;
      throw new AppError('This is too long for Pregled AI. Send a shorter message.');
    }
    turns.unshift({ role: message.role === 'user' ? 'user' : 'assistant', text });
  }
  return turns;
}

export async function completeCloud({ system, messages, tools, signal, onText, own }: CompletionRequest): Promise<Completion> {
  if (!cloud) throw new AppError('Sign in to Pregled first.');
  if (tools.length) throw new AppError('Pregled AI answers questions but cannot work on projects. Pick another AI for this chat.');
  const text = await cloud({ system, turns: cloudTurns(messages, room() - system.length), signal, own: !!own, onText });
  return { text, toolCalls: [], usage: { input: 0, cacheRead: 0, cacheWrite: 0, output: 0 } };
}
