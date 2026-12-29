export type ProviderId = 'claude' | 'openai' | 'gemini' | 'ollama' | 'phone' | 'pregled';
export type Effort = 'default' | 'low' | 'medium' | 'high';

export interface ToolCall {
  id: string;
  name: string;
  args: Record<string, unknown>;
  /** Set when the AI sent arguments that are not valid JSON. The call must not run. */
  invalid?: boolean;
}

export interface Usage {
  /** Input tokens at full price. */
  input: number;
  cacheRead: number;
  cacheWrite: number;
  output: number;
}

export interface Change {
  path: string;
  /** null: the file did not exist. */
  old: string | null;
  /** null: the file will be deleted. */
  new: string | null;
}

export type ChangeStatus = 'pending' | 'applied' | 'skipped' | 'undone';

export interface ToolResult {
  id: string;
  name: string;
  content: string;
  isError?: boolean;
  /** A short line for people, such as "Read src/app.ts". */
  label: string;
  change?: Change;
  status?: ChangeStatus;
}

export interface UserMessage {
  role: 'user';
  /** What the AI receives. */
  text: string;
  /** What the person typed. */
  display: string;
}

export interface AssistantMessage {
  role: 'assistant';
  text: string;
  toolCalls: ToolCall[];
  provider: ProviderId;
  model: string;
  /** The provider's own reply, sent back unchanged to the same provider. */
  raw?: unknown;
  usage?: Usage;
  stopped?: boolean;
}

export interface ToolMessage {
  role: 'tool';
  results: ToolResult[];
}

export type Message = UserMessage | AssistantMessage | ToolMessage;

export interface ToolSpec {
  name: string;
  description: string;
  parameters: { type: 'object'; properties: Record<string, unknown>; required: string[] };
}

export interface CompletionRequest {
  /** For Ollama: the address of the PC. */
  apiKey: string;
  model: string;
  effort: Effort;
  system: string;
  messages: Message[];
  tools: ToolSpec[];
  signal: AbortSignal;
  onText: (delta: string) => void;
  /** For Ollama: how many tokens fit in the PC's memory. */
  context?: number;
  /** For Pregled AI: a suggestion the app makes by itself, counted apart from the person's own messages. */
  own?: boolean;
}

export interface Completion {
  text: string;
  toolCalls: ToolCall[];
  raw?: unknown;
  usage: Usage;
}

/** A problem worth showing to the person, in plain words. */
export class AppError extends Error {
  status?: number;
  retryAfter?: number;
  constructor(message: string, options: { status?: number; retryAfter?: number } = {}) {
    super(message);
    this.name = 'AppError';
    this.status = options.status;
    this.retryAfter = options.retryAfter;
  }
}

/** A problem the AI can read and fix, such as a wrong path. */
export class ToolError extends Error {}

export type FetchLike = (url: string, init?: any) => Promise<any>;
