import { ToolError } from './types.ts';

/** The same rules as Etcode's tools.py. */
export const IGNORED_DIRS = new Set([
  '.git', '.etcode', 'node_modules', '__pycache__', '.venv', 'venv', 'dist', 'build', '.idea', '.vscode',
  '.mypy_cache', '.pytest_cache',
]);
const BLOCKED_DIRS = new Set(['.git', '.etcode']);
const SENSITIVE = ['.env', '.env.*', '*.pem', '*.key', '*.pfx', 'id_rsa*', 'id_ed25519*', '.netrc', 'api.json', 'credentials.json'];
const SAFE_SUFFIXES = ['.example', '.sample', '.template'];

export function globToRegExp(glob: string): RegExp {
  const body = [...glob]
    .map((ch) => (ch === '*' ? '.*' : ch === '?' ? '.' : ch.replace(/[\\^$.*+?()[\]{}|/-]/g, '\\$&')))
    .join('');
  return new RegExp(`^${body}$`, 's');
}

const SENSITIVE_RX = SENSITIVE.map(globToRegExp);

export function isSensitive(name: string): boolean {
  const lowered = name.toLowerCase();
  if (SAFE_SUFFIXES.some((suffix) => lowered.endsWith(suffix))) return false;
  return SENSITIVE_RX.some((rx) => rx.test(lowered));
}

/** Files the AI may never see: secrets, and anything in .git or .etcode. */
export function isBlocked(path: string): boolean {
  const parts = path.split('/');
  return parts.some((part) => BLOCKED_DIRS.has(part.toLowerCase())) || isSensitive(parts[parts.length - 1]);
}

export function isIgnored(path: string): boolean {
  return path.split('/').slice(0, -1).some((part) => IGNORED_DIRS.has(part));
}

/** Clean a path from the AI. Returns '' for the repo root. Throws when it leaves the repo or is off limits. */
export function resolvePath(path: unknown, allowRoot = false): string {
  if (typeof path !== 'string' || !path.trim()) {
    if (allowRoot && (path === undefined || path === null || path === '')) return '';
    throw new ToolError('The path is empty.');
  }
  const text = path.trim().replace(/\\/g, '/');
  if (text.startsWith('/') || /^[A-Za-z]:/.test(text) || /[\0-\x1f]/.test(text)) {
    throw new ToolError(`The path is outside the project: ${path}`);
  }
  const parts: string[] = [];
  for (const part of text.split('/')) {
    if (part === '' || part === '.') continue;
    if (part === '..') {
      if (!parts.length) throw new ToolError(`The path is outside the project: ${path}`);
      parts.pop();
    } else parts.push(part);
  }
  if (!parts.length) {
    if (allowRoot) return '';
    throw new ToolError('That path is the project folder itself. Give a file path.');
  }
  if (parts.some((part) => BLOCKED_DIRS.has(part.toLowerCase()))) {
    throw new ToolError('Access to .git and .etcode folders is blocked.');
  }
  const name = parts[parts.length - 1];
  if (isSensitive(name)) throw new ToolError(`${name} looks like a secrets file, so it is blocked.`);
  return parts.join('/');
}
