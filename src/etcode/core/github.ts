import { send } from './http.ts';
import { AppError, type Change, type FetchLike } from './types.ts';
import type { FileSource, TreeFile } from './workspace.ts';

const API = 'https://api.github.com';
const MAX_CACHE_CHARS = 30_000_000;
const encodePath = (path: string) => path.split('/').map(encodeURIComponent).join('/');

export interface Repo {
  fullName: string;
  defaultBranch: string;
  isPrivate: boolean;
  description: string | null;
  canPush: boolean;
}

export interface Snapshot {
  commit: string;
  tree: string;
  files: TreeFile[];
  truncated: boolean;
}

export class GitHub {
  private token: string;
  private fetcher: FetchLike;

  constructor(token: string, fetcher: FetchLike) {
    this.token = token;
    this.fetcher = fetcher;
  }

  private async call(path: string, init: { method?: string; body?: unknown; signal?: AbortSignal; accept?: string } = {}): Promise<any> {
    return send('GitHub', this.fetcher, `${API}${path}`, {
      method: init.method ?? 'GET',
      signal: init.signal,
      headers: {
        accept: init.accept ?? 'application/vnd.github+json',
        authorization: `Bearer ${this.token}`,
        'x-github-api-version': '2022-11-28',
        ...(init.body ? { 'content-type': 'application/json' } : {}),
      },
      ...(init.body ? { body: JSON.stringify(init.body) } : {}),
    });
  }

  private async json(path: string, init?: Parameters<GitHub['call']>[1]): Promise<any> {
    return (await this.call(path, init)).json();
  }

  async login(): Promise<string> {
    return (await this.json('/user')).login;
  }

  async repos(page = 1): Promise<Repo[]> {
    const list = await this.json(`/user/repos?sort=pushed&per_page=100&page=${page}`);
    return list.map((repo: any) => ({
      fullName: repo.full_name,
      defaultBranch: repo.default_branch,
      isPrivate: repo.private,
      description: repo.description,
      canPush: Boolean(repo.permissions?.push) && !repo.archived,
    }));
  }

  async branches(repo: string): Promise<string[]> {
    return (await this.json(`/repos/${repo}/branches?per_page=100`)).map((branch: any) => branch.name);
  }

  async snapshot(repo: string, ref: { branch: string } | { commit: string }): Promise<Snapshot> {
    const sha = 'commit' in ref ? ref.commit : (await this.json(`/repos/${repo}/git/ref/heads/${encodePath(ref.branch)}`)).object.sha;
    const commit = await this.json(`/repos/${repo}/git/commits/${sha}`);
    const tree = await this.json(`/repos/${repo}/git/trees/${commit.tree.sha}?recursive=1`);
    return {
      commit: sha,
      tree: commit.tree.sha,
      truncated: Boolean(tree.truncated),
      files: tree.tree
        .filter((item: any) => item.type !== 'tree')
        .map((item: any) => ({ path: item.path, sha: item.sha, size: item.size ?? 0, mode: item.mode })),
    };
  }

  /** Reads files by their hash, so what was read once never has to be read again. */
  source(repo: string): FileSource {
    const cache = new Map<string, string>();
    let cached = 0;
    const remember = (sha: string, text: string) => {
      if (cached + text.length > MAX_CACHE_CHARS) {
        cache.clear();
        cached = 0;
      }
      cache.set(sha, text);
      cached += text.length;
    };
    const read = async (file: TreeFile, signal?: AbortSignal) => {
      const known = cache.get(file.sha);
      if (known !== undefined) return known;
      const response = await this.call(`/repos/${repo}/git/blobs/${file.sha}`, { accept: 'application/vnd.github.raw+json', signal });
      const text: string = await response.text();
      remember(file.sha, text);
      return text;
    };
    const readMany = async (files: TreeFile[], signal?: AbortSignal) => {
      const out = new Map<string, string>();
      const bySha = new Map<string, string[]>();
      const missing: TreeFile[] = [];
      for (const file of files) {
        const known = cache.get(file.sha);
        if (known !== undefined) out.set(file.path, known);
        else if (bySha.has(file.sha)) bySha.get(file.sha)!.push(file.path);
        else {
          bySha.set(file.sha, [file.path]);
          missing.push(file);
        }
      }
      const batches: TreeFile[][] = [];
      let batch: TreeFile[] = [];
      let bytes = 0;
      for (const file of missing) {
        if (batch.length && (batch.length >= 50 || bytes + file.size > 1_000_000)) {
          batches.push(batch);
          batch = [];
          bytes = 0;
        }
        batch.push(file);
        bytes += file.size;
      }
      if (batch.length) batches.push(batch);
      const [owner, name] = repo.split('/');
      const load = async (group: TreeFile[]) => {
        const fields = group.map((file, i) => `f${i}: object(oid: "${file.sha.replace(/[^0-9a-f]/g, '')}") { ... on Blob { text isBinary isTruncated } }`);
        const response = await this.json('/graphql', {
          method: 'POST',
          signal,
          body: { query: `query($owner: String!, $name: String!) { repository(owner: $owner, name: $name) { ${fields.join(' ')} } }`, variables: { owner, name } },
        });
        if (!response.data?.repository) throw new AppError(`GitHub: ${response.errors?.[0]?.message ?? 'could not read the files.'}`);
        group.forEach((file, i) => {
          const blob = response.data.repository[`f${i}`];
          if (typeof blob?.text !== 'string' || blob.isBinary || blob.isTruncated) return;
          remember(file.sha, blob.text);
          for (const path of bySha.get(file.sha)!) out.set(path, blob.text);
        });
      };
      let next = 0;
      await Promise.all(Array.from({ length: Math.min(4, batches.length) }, async () => {
        while (next < batches.length) await load(batches[next++]);
      }));
      return out;
    };
    return { read, readMany };
  }

  /** What a branch changed compared with another one, as patches. */
  async compare(repo: string, base: string, head: string): Promise<{ path: string; patch: string }[]> {
    const result = await this.json(`/repos/${repo}/compare/${encodeURIComponent(base)}...${encodeURIComponent(head)}`);
    return (result.files ?? []).map((file: any) => ({ path: file.filename, patch: file.patch ?? '(no text diff)' }));
  }

  /**
   * Commit the changes to a branch made by Etcode. Creates the branch, or adds to it when it exists.
   * Never forces, and refuses any branch that is not its own.
   */
  async commit(repo: string, options: {
    branch: string; isNew: boolean; parent: string; tree: string; message: string; changes: Change[]; mode: (path: string) => string;
  }): Promise<string> {
    if (!options.branch.startsWith('etcode/')) throw new AppError('Etcode only sends changes to its own branches.');
    const tree = await this.json(`/repos/${repo}/git/trees`, {
      method: 'POST',
      body: {
        base_tree: options.tree,
        tree: options.changes.map((change) => ({
          path: change.path, mode: options.mode(change.path), type: 'blob', ...(change.new === null ? { sha: null } : { content: change.new }),
        })),
      },
    });
    const commit = await this.json(`/repos/${repo}/git/commits`, {
      method: 'POST',
      body: { message: options.message, tree: tree.sha, parents: [options.parent] },
    });
    if (options.isNew) {
      await this.json(`/repos/${repo}/git/refs`, { method: 'POST', body: { ref: `refs/heads/${options.branch}`, sha: commit.sha } });
    } else {
      await this.json(`/repos/${repo}/git/refs/heads/${encodePath(options.branch)}`, { method: 'PATCH', body: { sha: commit.sha, force: false } });
    }
    return commit.sha;
  }

  async openPull(repo: string, options: { title: string; body: string; head: string; base: string }): Promise<string> {
    return (await this.json(`/repos/${repo}/pulls`, { method: 'POST', body: options })).html_url;
  }
}

export interface DeviceCode {
  deviceCode: string;
  userCode: string;
  url: string;
  interval: number;
  expiresAt: number;
}

async function loginCall(fetcher: FetchLike, path: string, body: object, signal?: AbortSignal): Promise<any> {
  const response = await send('GitHub', fetcher, `https://github.com/login/${path}`, {
    method: 'POST', signal, headers: { accept: 'application/json', 'content-type': 'application/json' }, body: JSON.stringify(body),
  });
  return response.json();
}

export async function startDeviceLogin(fetcher: FetchLike, clientId: string): Promise<DeviceCode> {
  const data = await loginCall(fetcher, 'device/code', { client_id: clientId, scope: 'repo' });
  if (!data.device_code) throw new AppError(`GitHub: ${data.error_description ?? 'could not start sign-in.'}`);
  return {
    deviceCode: data.device_code, userCode: data.user_code, url: 'https://github.com/login/device',
    interval: data.interval ?? 5, expiresAt: Date.now() + (data.expires_in ?? 900) * 1000,
  };
}

/** Asks once whether the person has approved. Returns the token, or how long to wait before asking again. */
export async function pollDeviceLogin(fetcher: FetchLike, clientId: string, code: DeviceCode, signal?: AbortSignal): Promise<{ token: string } | { wait: number }> {
  if (Date.now() > code.expiresAt) throw new AppError('The code expired. Start again.');
  const data = await loginCall(fetcher, 'oauth/access_token', {
    client_id: clientId, device_code: code.deviceCode, grant_type: 'urn:ietf:params:oauth:grant-type:device_code',
  }, signal);
  if (data.access_token) return { token: data.access_token };
  if (data.error === 'authorization_pending') return { wait: code.interval };
  if (data.error === 'slow_down') return { wait: data.interval ?? code.interval + 5 };
  throw new AppError(data.error === 'access_denied' ? 'You cancelled the sign-in.' : `GitHub: ${data.error_description ?? data.error ?? 'sign-in failed.'}`);
}
