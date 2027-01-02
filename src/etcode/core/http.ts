import { AppError, type FetchLike, type CompletionRequest, type Effort } from './types.ts';

function retryAfter(header: string | null, message: string): number | undefined {
  const seconds = Number(header);
  if (header && Number.isFinite(seconds)) return seconds;
  const match = /(?:retry|try again) in ([\d.]+)\s*(ms|s)/i.exec(message);
  return match ? Number(match[1]) / (match[2].toLowerCase() === 'ms' ? 1000 : 1) : undefined;
}

/** Turn a failed response into a message a person can act on. */
export async function failure(service: string, response: any): Promise<AppError> {
  const body: string = await response.text().catch(() => '');
  let detail = '';
  try {
    const parsed = JSON.parse(body);
    const json = Array.isArray(parsed) ? parsed[0] : parsed;
    detail = (typeof json?.error === 'string' ? json.error : json?.error?.message) ?? json?.message ?? '';
    if (Array.isArray(json?.errors)) detail += ` ${json.errors.map((e: any) => e?.message ?? '').join(' ')}`;
  } catch {
    // Not JSON: an error page. The status says enough.
  }
  detail = String(detail).trim().slice(0, 400);
  const status: number = response.status;
  const lead =
    status === 401 ? `${service} did not accept your key or token. Check it in Settings.`
    : status === 403 ? `${service} refused this.`
    : status === 404 ? `${service} could not find this, or your key has no access to it.`
    : status === 429 ? `${service} says you reached a limit.`
    : status >= 500 ? `${service} has a problem right now.`
    : `${service} returned an error (${status}).`;
  return new AppError(detail ? `${lead} ${detail}` : lead, { status, retryAfter: retryAfter(response.headers?.get?.('retry-after') ?? null, detail) });
}

export async function send(service: string, fetcher: FetchLike, url: string, init: any): Promise<any> {
  let response: any;
  try {
    response = await fetcher(url, init);
  } catch (error) {
    if (init?.signal?.aborted) throw error;
    throw new AppError(`Could not reach ${service}. Check your connection.`);
  }
  if (!response.ok) throw await failure(service, response);
  return response;
}

export function parseArgs(json: string): { args: Record<string, unknown>; invalid?: boolean } {
  try {
    const value = JSON.parse(json || '{}');
    if (value && typeof value === 'object' && !Array.isArray(value)) return { args: value };
  } catch {
    // Reported to the AI below.
  }
  return { args: {}, invalid: true };
}

export const TOO_LONG = '\n\n_The reply reached its length limit and was cut off._';

/** In a chat without a project, "Auto" means the quickest setting. With a project the AI's own default does better work. */
export const effortFor = (request: Pick<CompletionRequest, 'effort' | 'tools'>, supported: boolean): Effort =>
  request.effort === 'default' && supported && !request.tools.length ? 'low' : request.effort;
