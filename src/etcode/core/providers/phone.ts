import { TOO_LONG } from '../http.ts';
import { AppError, type Completion, type CompletionRequest, type Message } from '../types.ts';

/** ready: can answer. download: the phone supports it but has to fetch it first. none: this phone cannot run it. */
export type PhoneStatus = 'none' | 'download' | 'downloading' | 'ready';

/** Gemini Nano, the AI that Android runs on the phone itself. */
export interface PhoneAI {
  status(): Promise<PhoneStatus>;
  /** Downloads the AI if needed. Resolves when it is ready. */
  prepare(onProgress: (done: number, total: number) => void): Promise<void>;
  warm(): Promise<void>;
  ask(request: { system: string; turns: Turn[]; signal: AbortSignal; onText: (text: string) => void }): Promise<{ text: string; cut: boolean }>;
}
export interface Turn { role: 'user' | 'model'; text: string }

export const PHONE_MODEL = 'Gemini Nano';
/** It reads far less than other AIs. The phone counts exactly and drops older messages; this only keeps the instructions short. */
const MAX_SYSTEM = 2_400;

let phone: PhoneAI | null = null;
export const setPhone = (ai: PhoneAI | null) => void (phone = ai);
export const getPhone = () => phone;

/** Turns have to alternate, so messages without an answer are joined with the next one. */
export function phoneTurns(messages: Message[]): Turn[] {
  const turns: Turn[] = [];
  for (const message of messages) {
    const text = message.role === 'tool' ? '' : message.text.trim();
    if (!text) continue;
    const role = message.role === 'user' ? 'user' : 'model';
    const last = turns[turns.length - 1];
    if (last?.role === role) last.text += `\n\n${text}`;
    else if (last || role === 'user') turns.push({ role, text });
  }
  return turns;
}

export function phoneError(error: unknown): AppError {
  const code = (error as { code?: string })?.code;
  if (code === 'BUSY') return new AppError('The AI on this phone is busy.', { status: 429 });
  if (code === 'QUOTA') return new AppError('The AI on this phone reached its limit for today, to save battery. Try again later, or pick another AI.');
  if (code === 'BACKGROUND') return new AppError('The AI on this phone only works while the app is open. Try again.');
  if (code === 'LARGE') return new AppError('This is too long for the AI on this phone. Send a shorter message, or pick another AI.');
  if (code === 'DISK') return new AppError('There is not enough free storage for the AI on this phone.');
  if (code === 'POLICY') return new AppError('The AI on this phone would not answer this. Try other words, or pick another AI.');
  return new AppError(`The AI on this phone had a problem. ${error instanceof Error ? error.message.slice(0, 300) : ''}`.trim());
}

export async function completePhone(request: CompletionRequest): Promise<Completion> {
  if (!phone) throw new AppError('This phone has no built-in AI that apps can use. Pick another AI.');
  if (request.tools.length) throw new AppError('The AI on this phone is too small to work on projects. Pick another AI for this chat.');
  const { system, messages, signal, onText } = request;
  try {
    const { text, cut } = await phone.ask({ system: system.slice(0, MAX_SYSTEM), turns: phoneTurns(messages), signal, onText });
    if (signal.aborted) throw new Error('aborted');
    return { text: cut ? text + TOO_LONG : text, toolCalls: [], usage: { input: 0, cacheRead: 0, cacheWrite: 0, output: 0 } };
  } catch (error) {
    if (signal.aborted) throw error;
    throw phoneError(error);
  }
}
