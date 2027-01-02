import type { Completion, CompletionRequest, FetchLike, ProviderId, Usage } from '../types.ts';
import { CLOUD_MODEL, completeCloud } from './cloud.ts';
import { claudeModels, completeClaude } from './claude.ts';
import { completeGemini, geminiModels } from './gemini.ts';
import { completeOllama, ollamaModels } from './ollama.ts';
import { completeOpenAI, openaiModels } from './openai.ts';
import { completePhone, PHONE_MODEL } from './phone.ts';

export const PROVIDERS: Record<ProviderId, { label: string; model: string; keyUrl: string; keyHint: string }> = {
  claude: { label: 'Claude', model: 'claude-sonnet-5-6', keyUrl: 'https://platform.claude.com/settings/keys', keyHint: 'sk-ant-...' },
  openai: { label: 'OpenAI', model: 'gpt-4o', keyUrl: 'https://platform.openai.com/api-keys', keyHint: 'sk-...' },
  gemini: { label: 'Gemini', model: 'gemini-3.5-flash', keyUrl: 'https://aistudio.google.com/apikey', keyHint: 'Your Gemini key' },
  // Runs on the person's own PC. Its "key" is the address of that PC, and its model is whatever they installed.
  ollama: { label: 'My PC', model: '', keyUrl: 'https://ollama.com/download', keyHint: '192.168.1.20' },
  // Gemini Nano, built into the phone. It needs no key; the saved "key" only says that the person turned it on.
  phone: { label: 'Phone', model: PHONE_MODEL, keyUrl: '', keyHint: '' },
  // Shared by everyone who is signed in to Pregled. The key is on the server; the saved "key" only says that the person is signed in.
  pregled: { label: 'Pregled AI', model: CLOUD_MODEL, keyUrl: '', keyHint: '' },
};
export const PROVIDER_IDS = Object.keys(PROVIDERS) as ProviderId[];
/** The AIs that need a key from the person's own account. */
export const KEY_IDS = PROVIDER_IDS.filter((id) => id !== 'ollama' && id !== 'phone' && id !== 'pregled');

export function complete(provider: ProviderId, request: CompletionRequest, fetcher: FetchLike, web = false): Promise<Completion> {
  if (provider === 'claude') return completeClaude(request, fetcher, web);
  if (provider === 'ollama') return completeOllama(request, fetcher);
  if (provider === 'phone') return completePhone(request);
  if (provider === 'pregled') return completeCloud(request);
  return provider === 'openai' ? completeOpenAI(request, fetcher) : completeGemini(request, fetcher);
}

export function listModels(provider: ProviderId, apiKey: string, fetcher: FetchLike, web = false): Promise<string[]> {
  if (provider === 'claude') return claudeModels(apiKey, fetcher, web);
  if (provider === 'ollama') return ollamaModels(apiKey, fetcher);
  if (provider === 'phone') return Promise.resolve([PHONE_MODEL]);
  if (provider === 'pregled') return Promise.resolve([CLOUD_MODEL]);
  return provider === 'openai' ? openaiModels(apiKey, fetcher) : geminiModels(apiKey, fetcher);
}

/** List prices in dollars per million tokens: [input, output, cache read]. Models that are not here show tokens only. */
const PRICES: Record<string, [number, number, number]> = {
  'claude-fable-5-2': [8, 40, 0.2],
  'claude-opus-5-6': [4, 20, 0.2],
  'claude-opus-5-5': [4, 20, 0.2],
  'claude-sonnet-5-6': [2, 10, 0.1],
  'claude-sonnet-5-5': [2, 10, 0.1],
  'gpt-4o': [2.5, 10, 1.25],
};

export function costOf(model: string, usage: Usage): number | null {
  const price = PRICES[model];
  if (!price) return null;
  const [input, output, read] = price;
  return (usage.input * input + usage.cacheWrite * input * 1.25 + usage.cacheRead * read + usage.output * output) / 1_000_000;
}
