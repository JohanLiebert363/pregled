import * as Crypto from 'expo-crypto';
import { fetch as expoFetch } from 'expo/fetch';
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

import { runTurn, type Decision } from '@/core/agent.ts';
import { diffText } from '@/core/diff.ts';
import { GitHub, type Repo } from '@/core/github.ts';
import { systemPrompt } from '@/core/prompt.ts';
import { listModels, PROVIDER_IDS, PROVIDERS } from '@/core/providers/index.ts';
import { checkFit, describeFit, pcAddress, type Fit } from '@/core/providers/ollama.ts';
import { isBlocked } from '@/core/safety.ts';
import { parseSlash, renderSkill } from '@/core/skills.ts';
import { AppError, ToolError, type Change, type Effort, type FetchLike, type Message, type ProviderId } from '@/core/types.ts';
import { Workspace, type WorkspaceState } from '@/core/workspace.ts';
import { secrets } from './secrets';
import { storage } from './storage';

export const fetcher: FetchLike = (url, init) => (Platform.OS === 'web' ? globalThis.fetch(url, init) : expoFetch(url, init));
const WEB = Platform.OS === 'web';

export interface Settings {
  provider: ProviderId;
  models: Partial<Record<ProviderId, string>>;
  effort: Effort;
  login: string | null;
}

export interface ChatMeta {
  id: string;
  title: string;
  repo: string;
  branch: string;
  updatedAt: number;
}

export interface Chat extends ChatMeta {
  defaultBranch: string;
  canPush: boolean;
  /** The commit the working copy starts from. */
  commit: string;
  tree: string;
  /** The branch Etcode made, once changes were sent to GitHub. */
  workBranch: string | null;
  pullUrl: string | null;
  system: string | null;
  messages: Message[];
  workspace: WorkspaceState;
  /** Things the AI should hear with the next message, such as an undo. */
  notes: string[];
}

export interface State {
  ready: boolean;
  settings: Settings;
  /** Which AIs have a key. The keys themselves stay out of the screens. */
  keys: Record<ProviderId, boolean>;
  /** How well each model on the PC fits in its memory, as far as we checked since the app started. */
  fits: Record<string, Fit>;
  chats: ChatMeta[];
  chat: Chat | null;
  loadingChat: boolean;
  truncated: boolean;
  running: boolean;
  /** Sending to GitHub, undoing and so on. */
  busy: boolean;
  status: string;
  live: string;
  pending: Change | null;
  auto: boolean;
  error: string | null;
}

let state: State = {
  ready: false,
  settings: { provider: 'claude', models: {}, effort: 'default', login: null },
  keys: { claude: false, openai: false, gemini: false, ollama: false },
  fits: {},
  chats: [], chat: null, loadingChat: false, truncated: false, running: false, busy: false,
  status: '', live: '', pending: null, auto: false, error: null,
};
const listeners = new Set<() => void>();
const set = (patch: Partial<State>) => {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
};
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export function useStore<T>(select: (state: State) => T): T {
  return useSyncExternalStore(subscribe, () => select(state), () => select(state));
}
export const getState = () => state;

const apiKeys: Partial<Record<ProviderId, string>> = {};
let github: GitHub | null = null;
let workspace: Workspace | null = null;
let abort: AbortController | null = null;
let turn: Promise<void> | null = null;
let decide: ((decision: Decision) => void) | null = null;
/** Grows with every chat switch, so a slow load cannot replace a newer one. */
let opening = 0;

export const describe = (error: unknown): string =>
  error instanceof AppError || error instanceof ToolError ? error.message : `Something went wrong: ${error instanceof Error ? error.message : String(error)}`;

export const modelOf = (settings: Settings): string => settings.models[settings.provider] ?? PROVIDERS[settings.provider].model;

function requireGitHub(): GitHub {
  if (!github) throw new AppError('Connect GitHub in Settings first.');
  return github;
}

// ---- saving ---------------------------------------------------------------

let writes: Promise<unknown> = Promise.resolve();
const write = (job: () => Promise<unknown>) => (writes = writes.then(job, job).catch((error) => set({ error: `Could not save: ${describe(error)}` })));

function saveChat(chat: Chat): void {
  const meta: ChatMeta = { id: chat.id, title: chat.title, repo: chat.repo, branch: chat.branch, updatedAt: chat.updatedAt };
  const chats = [meta, ...state.chats.filter((item) => item.id !== chat.id)].sort((a, b) => b.updatedAt - a.updatedAt);
  set({ chat, chats });
  void write(async () => {
    await storage.set(`chat:${chat.id}`, JSON.stringify(chat));
    await storage.set('chats', JSON.stringify(state.chats));
  });
}

function patchChat(patch: Partial<Chat>): void {
  if (state.chat) saveChat({ ...state.chat, updatedAt: Date.now(), ...patch });
}

export function updateSettings(patch: Partial<Settings>): void {
  set({ settings: { ...state.settings, ...patch } });
  void write(() => storage.set('settings', JSON.stringify(state.settings)));
}

function parse<T>(text: string | null, fallback: T): T {
  try {
    return text ? (JSON.parse(text) as T) : fallback;
  } catch {
    return fallback;
  }
}

export async function start(): Promise<void> {
  try {
    const settings = { ...state.settings, ...parse<Partial<Settings>>(await storage.get('settings'), {}) };
    const chats = parse<ChatMeta[]>(await storage.get('chats'), []);
    const keys = { ...state.keys };
    for (const id of PROVIDER_IDS) {
      const key = await secrets.get(`key.${id}`);
      if (key) apiKeys[id] = key;
      keys[id] = Boolean(key);
    }
    const token = await secrets.get('github');
    if (token) github = new GitHub(token, fetcher);
    else settings.login = null;
    set({ settings, chats, keys });
    if (chats[0] && token) void openChat(chats[0].id);
  } catch (error) {
    set({ error: describe(error) });
  } finally {
    set({ ready: true });
  }
}

// ---- keys and sign-in -----------------------------------------------------

/** Checks the key with the provider before saving it. */
export async function saveKey(provider: ProviderId, value: string): Promise<void> {
  const local = provider === 'ollama';
  const key = local ? pcAddress(value, WEB) : value.trim();
  if (!/^[\x21-\x7e]+$/.test(key)) throw new AppError('That does not look like an API key.');
  const models = await listModels(provider, key, fetcher, WEB);
  if (local && !models.length) throw new AppError('Your PC answered, but Ollama has no model that can use tools yet. Run this on your PC, then try again: ollama pull qwen3.5:9b');
  await secrets.set(`key.${provider}`, key);
  apiKeys[provider] = key;
  const first = !Object.values(state.keys).some(Boolean);
  set({ keys: { ...state.keys, [provider]: true } });
  if (first) updateSettings({ provider });
  if (local) {
    set({ fits: {} });
    if (!models.includes(state.settings.models.ollama ?? '')) updateSettings({ models: { ...state.settings.models, ollama: models[0] } });
  }
}

export async function removeKey(provider: ProviderId): Promise<void> {
  await secrets.remove(`key.${provider}`);
  delete apiKeys[provider];
  set({ keys: { ...state.keys, [provider]: false } });
}

const missingKey = (provider: ProviderId) =>
  new AppError(provider === 'ollama' ? 'Connect your PC in Settings first.' : `Add a key for ${PROVIDERS[provider].label} in Settings first.`);

let checking: AbortController | null = null;

/** Loads a model on the PC to see whether its memory is enough. A newer check replaces an older one. */
export async function checkModel(model: string, signal?: AbortSignal): Promise<Fit> {
  const address = apiKeys.ollama;
  if (!address) throw missingKey('ollama');
  if (!model) throw new AppError('Pick a model for your PC first.');
  checking?.abort();
  const controller = new AbortController();
  checking = controller;
  const cancel = () => controller.abort();
  signal?.addEventListener('abort', cancel, { once: true });
  try {
    const fit = await checkFit(address, model, fetcher, controller.signal);
    set({ fits: { ...state.fits, [model]: fit } });
    return fit;
  } finally {
    signal?.removeEventListener('abort', cancel);
    if (checking === controller) checking = null;
  }
}

/** How much the AI can keep in mind. Only our own PC has a limit we have to measure. */
async function contextFor(provider: ProviderId, model: string, signal: AbortSignal): Promise<number | undefined> {
  if (provider !== 'ollama') return undefined;
  let fit = state.fits[model];
  if (!fit || fit.kind === 'no') {
    set({ status: 'Checking the memory of your PC' });
    fit = await checkModel(model, signal);
  }
  if (fit.kind === 'no') throw new AppError(describeFit(fit));
  return fit.context;
}

export async function connectGitHub(value: string): Promise<void> {
  const token = value.trim();
  if (!/^[\x21-\x7e]+$/.test(token)) throw new AppError('That does not look like a GitHub token.');
  const client = new GitHub(token, fetcher);
  const login = await client.login();
  await secrets.set('github', token);
  github = client;
  updateSettings({ login });
}

export async function disconnectGitHub(): Promise<void> {
  await closeChat();
  await secrets.remove('github');
  github = null;
  updateSettings({ login: null });
}

export async function deleteEverything(): Promise<void> {
  await closeChat();
  for (const id of PROVIDER_IDS) await removeKey(id);
  await disconnectGitHub();
  await write(async () => {
    for (const chat of state.chats) await storage.remove(`chat:${chat.id}`);
    await storage.remove('chats');
    await storage.remove('settings');
  });
  set({ chats: [], error: null, settings: { provider: 'claude', models: {}, effort: 'default', login: null } });
}

export const fetchRepos = (page: number): Promise<Repo[]> => requireGitHub().repos(page);
export const fetchBranches = (repo: string): Promise<string[]> => requireGitHub().branches(repo);
export function fetchModels(provider: ProviderId): Promise<string[]> {
  const key = apiKeys[provider];
  if (!key) return Promise.resolve([]);
  return listModels(provider, key, fetcher, WEB);
}

// ---- chats ----------------------------------------------------------------

async function closeChat(): Promise<number> {
  if (state.busy) throw new AppError('Etcode is still sending changes to GitHub. Try again in a moment.');
  const ticket = ++opening;
  stop();
  await turn?.catch(() => {});
  if (ticket === opening) {
    workspace = null;
    set({ chat: null, loadingChat: false, truncated: false, running: false, auto: false, error: null, live: '', status: '' });
  }
  return ticket;
}

export async function newChat(repo: Pick<Repo, 'fullName' | 'defaultBranch' | 'canPush'>, branch: string): Promise<void> {
  const ticket = await closeChat();
  if (ticket !== opening) return;
  set({ loadingChat: true });
  try {
    const client = requireGitHub();
    const snapshot = await client.snapshot(repo.fullName, { branch });
    if (ticket !== opening) return;
    workspace = new Workspace(snapshot.files, client.source(repo.fullName));
    set({
      truncated: snapshot.truncated,
      chat: {
        id: Crypto.randomUUID(), title: 'New chat', repo: repo.fullName, branch, defaultBranch: repo.defaultBranch, canPush: repo.canPush,
        updatedAt: Date.now(), commit: snapshot.commit, tree: snapshot.tree, workBranch: null, pullUrl: null, system: null, messages: [],
        workspace: workspace.state, notes: [],
      },
    });
  } catch (error) {
    if (ticket === opening) set({ error: describe(error) });
    throw error;
  } finally {
    if (ticket === opening) set({ loadingChat: false });
  }
}

export async function openChat(id: string): Promise<void> {
  if (state.chat?.id === id && workspace) return;
  let ticket = -1;
  try {
    ticket = await closeChat();
    if (ticket !== opening) return;
    set({ loadingChat: true });
    await writes;
    const saved = parse<Chat | null>(await storage.get(`chat:${id}`), null);
    if (ticket !== opening) return;
    if (!saved) throw new AppError('This chat could not be read.');
    // A change that was waiting when the app closed was never applied.
    const messages = saved.messages.map((message) =>
      message.role === 'tool' ? { ...message, results: message.results.map((r) => (r.status === 'pending' ? { ...r, status: 'skipped' as const } : r)) } : message,
    );
    const chat = { ...saved, messages };
    set({ chat });
    await loadWorkspace(chat, ticket);
  } catch (error) {
    if (ticket === opening || ticket === -1) set({ error: describe(error) });
  } finally {
    if (ticket === opening) set({ loadingChat: false });
  }
}

async function loadWorkspace(chat: Chat, ticket: number): Promise<void> {
  const client = requireGitHub();
  const snapshot = await client.snapshot(chat.repo, { commit: chat.commit });
  if (ticket !== opening) return;
  workspace = new Workspace(snapshot.files, client.source(chat.repo), chat.workspace);
  // The commit decides. A saved tree can be old when the app closed while sending changes.
  set({ truncated: snapshot.truncated, chat: { ...state.chat!, tree: snapshot.tree } });
}

export async function deleteChat(id: string): Promise<void> {
  if (state.chat?.id === id) await closeChat();
  set({ chats: state.chats.filter((chat) => chat.id !== id) });
  await write(async () => {
    await storage.remove(`chat:${id}`);
    await storage.set('chats', JSON.stringify(state.chats));
  });
}

export async function renameChat(id: string, title: string): Promise<void> {
  const name = title.trim().slice(0, 80);
  if (!name) return;
  if (state.chat?.id === id) set({ chat: { ...state.chat, title: name } });
  set({ chats: state.chats.map((chat) => (chat.id === id ? { ...chat, title: name } : chat)) });
  await write(async () => {
    const saved = parse<Chat | null>(await storage.get(`chat:${id}`), null);
    if (saved) await storage.set(`chat:${id}`, JSON.stringify({ ...saved, title: name }));
    await storage.set('chats', JSON.stringify(state.chats));
  });
}

export const projectFiles = (): string[] => workspace?.paths() ?? [];

// ---- talking to the AI ----------------------------------------------------

const MAX_DIFF_CHARS = 60_000;

async function reviewText(chat: Chat, files: Workspace): Promise<string> {
  let text = (await files.changes()).map(diffText).join('\n\n');
  const head = chat.workBranch ?? chat.branch;
  if (!text && head !== chat.defaultBranch) {
    const changed = await requireGitHub().compare(chat.repo, chat.defaultBranch, head);
    text = changed.filter((file) => !isBlocked(file.path)).map((file) => `--- ${file.path}\n${file.patch}`).join('\n\n');
  }
  if (!text) throw new AppError('There is nothing to review yet. Make a change first, or start a chat on another branch.');
  return text.length > MAX_DIFF_CHARS ? `${text.slice(0, MAX_DIFF_CHARS)}\n... cut here. Read the files for the rest.` : text;
}

async function buildMessage(chat: Chat, files: Workspace, input: string): Promise<string> {
  const slash = parseSlash(input);
  if (!slash && /^\/[a-z]+(\s|$)/i.test(input)) throw new AppError(`There is no command ${input.split(/\s/)[0]}. Type / to see them all.`);
  let text = slash ? renderSkill(slash.skill, slash.args) : input;
  if (slash?.skill.needsDiff) text += `\n\nThe changes:\n${await reviewText(chat, files)}`;
  const known = new Set(files.paths());
  const mentioned = [...input.matchAll(/(?:^|\s)@(\S+)/g)].map((match) => (known.has(match[1]) ? match[1] : match[1].replace(/[.,;:!?)]+$/, '')));
  for (const path of new Set(mentioned)) if (known.has(path)) text += `\n\nAttached file ${await files.readFile({ path })}`;
  if (chat.notes.length) text = `(${chat.notes.join(' ')})\n\n${text}`;
  return text;
}

/** Returns false when the text was not sent, so the input box can keep it. */
export async function sendMessage(input: string): Promise<boolean> {
  const display = input.trim();
  if (!display) return false;
  if (state.pending) {
    answer({ action: 'skip', note: display });
    return true;
  }
  if (state.running || state.busy) return false;
  const { chat, settings } = state;
  const files = workspace;
  try {
    if (!chat || !files) throw new AppError(chat ? 'The project has not loaded yet. Check your connection and open the chat again.' : 'Pick a project first.');
    if (!apiKeys[settings.provider]) throw missingKey(settings.provider);
    set({ running: true, status: 'Preparing', error: null });
    const text = await buildMessage(chat, files, display);
    let system = chat.system;
    if (!system) {
      const instructions = files.exists('ETCODE.md') ? await files.load('ETCODE.md') : null;
      system = systemPrompt(chat.repo, chat.branch, files.outline(), instructions);
    }
    if (workspace !== files) return false;
    patchChat({
      system,
      notes: [],
      title: chat.messages.length || chat.title !== 'New chat' ? chat.title : display.replace(/\s+/g, ' ').slice(0, 60),
      messages: [...chat.messages, { role: 'user', text, display }],
    });
  } catch (error) {
    if (workspace === files) set({ running: false, status: '', error: describe(error) });
    return false;
  }
  runAgent(files);
  return true;
}

/** Ask again after an error. */
export function retry(): void {
  const last = state.chat?.messages[state.chat.messages.length - 1];
  if (!workspace || state.running || !last || last.role === 'assistant') return;
  if (!apiKeys[state.settings.provider]) return set({ error: missingKey(state.settings.provider).message });
  runAgent(workspace);
}

function runAgent(files: Workspace): void {
  const controller = new AbortController();
  abort = controller;
  const { provider, effort } = state.settings;
  const model = modelOf(state.settings);
  let live = '';
  let painted = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const paint = () => {
    timer = null;
    painted = Date.now();
    set({ live });
  };
  const clearLive = () => {
    if (timer) clearTimeout(timer);
    timer = null;
    live = '';
  };
  const append = (message: Message) => patchChat({ messages: [...state.chat!.messages, message] });
  set({ running: true, error: null, live: '', status: 'Thinking' });
  turn = contextFor(provider, model, controller.signal).then((context) => runTurn(
    { provider, model, context, apiKey: apiKeys[provider]!, effort, system: state.chat!.system!, workspace: files, signal: controller.signal, fetcher, web: WEB },
    {
      messages: () => state.chat!.messages,
      append: (message) => {
        clearLive();
        append(message);
        set({ live: '' });
      },
      setResults: (results) => patchChat({ messages: [...state.chat!.messages.slice(0, -1), { role: 'tool', results }] }),
      onText: (text) => {
        live += text;
        timer ??= setTimeout(paint, Math.max(0, 60 - (Date.now() - painted)));
      },
      onStatus: (status) => set({ status }),
      onApplied: () => patchChat({ workspace: files.state }),
      approve: (change) =>
        state.auto
          ? Promise.resolve<Decision>({ action: 'apply' })
          : new Promise<Decision>((resolve, reject) => {
              const onAbort = () => reject(new Error('aborted'));
              if (controller.signal.aborted) return onAbort();
              controller.signal.addEventListener('abort', onAbort, { once: true });
              decide = (decision) => {
                controller.signal.removeEventListener('abort', onAbort);
                resolve(decision);
              };
              set({ pending: change });
            }),
    },
  ))
    .catch((error) => {
      if (!controller.signal.aborted) return set({ error: describe(error) });
      const text = live;
      const messages = state.chat!.messages.map((message) =>
        message.role === 'tool' ? { ...message, results: message.results.map((r) => (r.status === 'pending' ? { ...r, status: 'skipped' as const } : r)) } : message,
      );
      patchChat({
        messages: [...messages, { role: 'assistant', text, toolCalls: [], provider, model, stopped: true }],
      });
    })
    .finally(() => {
      clearLive();
      decide = null;
      abort = null;
      turn = null;
      set({ running: false, pending: null, live: '', status: '' });
    });
}

export function stop(): void {
  abort?.abort();
}

export function answer(decision: Decision): void {
  const resolve = decide;
  decide = null;
  set({ pending: null });
  resolve?.(decision);
}

export const setAuto = (auto: boolean) => {
  set({ auto });
  if (auto && state.pending) answer({ action: 'apply' });
};
export const dismissError = () => set({ error: null });

// ---- the working copy -----------------------------------------------------

export async function currentChanges(): Promise<Change[]> {
  return workspace ? workspace.changes() : [];
}

async function exclusive<T>(job: (chat: Chat, files: Workspace) => Promise<T>): Promise<T> {
  if (state.running || state.busy) throw new AppError('Wait until Etcode is done, or stop it first.');
  if (!state.chat || !workspace) throw new AppError('Open a chat first.');
  set({ busy: true });
  try {
    return await job(state.chat, workspace);
  } finally {
    set({ busy: false });
  }
}

export const undoLast = () =>
  exclusive(async (chat, files) => {
    const change = await files.undo();
    if (change) patchChat({ workspace: files.state, notes: [...chat.notes, `I undid your last change to ${change.path}.`] });
    return change;
  });

export const revertFile = (path: string) =>
  exclusive(async (chat, files) => {
    files.revert(path);
    patchChat({ workspace: files.state, notes: [...chat.notes, `I put ${path} back to how it is on GitHub.`] });
  });

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '') || 'changes';

/** Send the applied changes to GitHub: one commit on Etcode's own branch, then a pull request. */
export const publish = (title: string) =>
  exclusive(async (chat, files) => {
    const client = requireGitHub();
    if (!chat.canPush) throw new AppError('You can read this project but not send changes to it.');
    const name = title.trim() || chat.title;
    const changes = await files.changes();
    let branch = chat.workBranch;
    if (changes.length) {
      const isNew = !branch;
      branch ??= `etcode/${slug(name)}-${Crypto.randomUUID().slice(0, 6)}`;
      const commit = await client.commit(chat.repo, { branch, isNew, parent: chat.commit, tree: chat.tree, message: name, changes, mode: (path) => files.mode(path) });
      // From here on the changes are on GitHub, so remember that before anything else can fail.
      patchChat({ workBranch: branch, commit, workspace: { overlay: {}, undo: [] }, notes: [...chat.notes, 'I sent the applied changes to GitHub.'] });
      workspace = null;
      const snapshot = await client.snapshot(chat.repo, { commit });
      workspace = new Workspace(snapshot.files, client.source(chat.repo));
      patchChat({ tree: snapshot.tree });
    }
    if (!branch) throw new AppError('There are no changes to send.');
    if (!state.chat!.pullUrl) {
      const url = await client.openPull(chat.repo, { title: name, head: branch, base: chat.branch, body: 'Made with Etcode Mobile.' });
      patchChat({ pullUrl: url });
    }
    return state.chat!.pullUrl!;
  });
