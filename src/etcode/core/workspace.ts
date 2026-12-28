import { globToRegExp, IGNORED_DIRS, isBlocked, isIgnored, resolvePath } from './safety.ts';
import { ToolError, type Change } from './types.ts';

export interface TreeFile {
  path: string;
  sha: string;
  size: number;
  mode: string;
}

/** Where file contents come from. GitHub in the app, a plain object in tests. */
export interface FileSource {
  read(file: TreeFile, signal?: AbortSignal): Promise<string>;
  /** Load many files at once. Leaves out files that are not text. */
  readMany(files: TreeFile[], signal?: AbortSignal): Promise<Map<string, string>>;
}

export interface WorkspaceState {
  /** Changed files: the new text, or null for a deleted file. */
  overlay: Record<string, string | null>;
  undo: Change[];
}

const MAX_FILE_BYTES = 2_000_000;
const MAX_OUTPUT_CHARS = 50_000;
const MAX_LIST = 400;
const MAX_MATCHES = 100;
const MAX_SEARCH_FILES = 1_500;
const MAX_SEARCH_FILE_BYTES = 200_000;
const BINARY = /\.(png|jpe?g|gif|webp|ico|icns|bmp|pdf|zip|gz|tgz|jar|exe|dll|so|dylib|woff2?|ttf|otf|eot|mp[34]|mov|wav|webm|ogg|sqlite|db|blend1?|pt|onnx|bin|class|pyc|keystore|jks)$/i;

const own = (object: object, key: string) => Object.prototype.hasOwnProperty.call(object, key);
const number = (value: unknown, fallback: number, name: string): number => {
  if (value === undefined || value === null || value === '') return fallback;
  const result = Number(value);
  if (!Number.isInteger(result)) throw new ToolError(`${name} must be a whole number.`);
  return result;
};
const truthy = (value: unknown, fallback = false): boolean =>
  value === undefined || value === null || value === '' ? fallback : typeof value === 'string' ? /^(true|1|yes)$/i.test(value) : Boolean(value);

/** The repo as the AI sees it: files on GitHub plus the changes you applied on the phone. */
export class Workspace {
  private files = new Map<string, TreeFile>();
  /** Every path in the repo, including links and submodules that the AI cannot open. */
  private taken = new Set<string>();
  private source: FileSource;
  state: WorkspaceState;

  constructor(tree: TreeFile[], source: FileSource, state?: WorkspaceState) {
    this.source = source;
    this.state = state ?? { overlay: {}, undo: [] };
    for (const file of tree) {
      this.taken.add(file.path);
      if (file.mode === '100644' || file.mode === '100755') this.files.set(file.path, file);
    }
  }

  mode(path: string): string {
    return this.files.get(path)?.mode ?? '100644';
  }

  exists(path: string): boolean {
    return own(this.state.overlay, path) ? this.state.overlay[path] !== null : this.files.has(path);
  }

  /** Files the AI and the @ menu may use. */
  paths(): string[] {
    const all = new Set(this.files.keys());
    for (const [path, text] of Object.entries(this.state.overlay)) {
      if (text === null) all.delete(path);
      else all.add(path);
    }
    return [...all].filter((path) => !isBlocked(path) && !isIgnored(path)).sort();
  }

  private async original(path: string, signal?: AbortSignal): Promise<string> {
    const file = this.files.get(path);
    if (!file) throw new ToolError(`No such file: ${path}`);
    if (file.size > MAX_FILE_BYTES) throw new ToolError(`${path} is too large (${file.size} bytes, limit ${MAX_FILE_BYTES}).`);
    const text = await this.source.read(file, signal);
    if (text.slice(0, 8192).includes('\0')) throw new ToolError(`${path} is a binary file.`);
    if (text.includes('\uFFFD')) throw new ToolError(`${path} is not valid UTF-8 text.`);
    return text;
  }

  async load(path: string, signal?: AbortSignal): Promise<string> {
    if (own(this.state.overlay, path)) {
      const text = this.state.overlay[path];
      if (text === null) throw new ToolError(`No such file: ${path}`);
      return text;
    }
    return this.original(path, signal);
  }

  listFiles(args: Record<string, unknown>): string {
    const base = resolvePath(args.path, true);
    const depth = Math.max(1, number(args.max_depth, 4, 'max_depth'));
    const prefix = base ? `${base}/` : '';
    const lines = new Set<string>();
    const inside = this.paths().filter((path) => path.startsWith(prefix));
    if (!inside.length) {
      if (base && this.exists(base)) throw new ToolError(`Not a folder: ${base}`);
      if (base) throw new ToolError(`No such folder: ${base}`);
      return 'The project is empty.';
    }
    for (const path of inside) {
      const parts = path.slice(prefix.length).split('/');
      for (let level = 1; level < parts.length && level <= depth; level++) lines.add(`${prefix}${parts.slice(0, level).join('/')}/`);
      if (parts.length <= depth) lines.add(path);
    }
    const all = [...lines];
    const shown = all.slice(0, MAX_LIST);
    if (all.length > MAX_LIST) shown.push(`... list cut at ${MAX_LIST} entries. List a subfolder to see more.`);
    return shown.join('\n');
  }

  async readFile(args: Record<string, unknown>, signal?: AbortSignal): Promise<string> {
    const path = resolvePath(args.path);
    const lines = (await this.load(path, signal)).replace(/\r\n/g, '\n').split('\n');
    if (lines[lines.length - 1] === '') lines.pop();
    if (!lines.length) return `${path} is empty.`;
    const start = Math.max(1, number(args.start_line, 1, 'start_line'));
    const end = Math.min(lines.length, number(args.end_line, lines.length, 'end_line'));
    if (start > lines.length) throw new ToolError(`start_line ${start} is past the end of the file (${lines.length} lines).`);
    if (end < start) throw new ToolError('end_line is before start_line.');
    const out: string[] = [];
    let used = 0;
    for (let n = start; n <= end; n++) {
      const line = `${String(n).padStart(5)}| ${lines[n - 1]}`;
      if (used + line.length + 1 > MAX_OUTPUT_CHARS) {
        out.push(out.length ? `... output cut after line ${n - 1}. Call read_file again with start_line=${n}.` : `${line.slice(0, MAX_OUTPUT_CHARS)}...`);
        break;
      }
      out.push(line);
      used += line.length + 1;
    }
    return `${path}: ${lines.length} lines\n${out.join('\n')}`;
  }

  async searchFiles(args: Record<string, unknown>, signal?: AbortSignal): Promise<string> {
    const base = resolvePath(args.path, true);
    if (typeof args.pattern !== 'string' || !args.pattern) throw new ToolError('pattern is empty.');
    let rx: RegExp;
    try {
      rx = new RegExp(args.pattern, truthy(args.ignore_case, true) ? 'i' : '');
    } catch (error) {
      throw new ToolError(`Invalid regular expression: ${(error as Error).message}`);
    }
    const glob = typeof args.file_glob === 'string' && args.file_glob ? globToRegExp(args.file_glob) : null;
    const wanted = this.paths().filter(
      (path) =>
        (!base || path === base || path.startsWith(`${base}/`)) &&
        !BINARY.test(path) &&
        (!glob || glob.test(path.split('/').pop()!)) &&
        (own(this.state.overlay, path) || this.files.get(path)!.size <= MAX_SEARCH_FILE_BYTES),
    );
    const files = wanted.slice(0, MAX_SEARCH_FILES);
    const remote = files.filter((path) => !own(this.state.overlay, path)).map((path) => this.files.get(path)!);
    const texts = await this.source.readMany(remote, signal);
    const results: string[] = [];
    let cut = false;
    outer: for (const path of files) {
      const text = own(this.state.overlay, path) ? this.state.overlay[path] : texts.get(path);
      if (typeof text !== 'string') continue;
      const lines = text.split('\n');
      for (let n = 0; n < lines.length; n++) {
        // Very long lines are generated code, and can make a bad pattern hang the app.
        if (!rx.test(lines[n].slice(0, 2_000))) continue;
        if (results.length >= MAX_MATCHES) {
          cut = true;
          break outer;
        }
        results.push(`${path}:${n + 1}: ${lines[n].trim().slice(0, 200)}`);
      }
    }
    if (!results.length) results.push('No matches.');
    if (cut) results.push(`... stopped at ${MAX_MATCHES} matches. Narrow the pattern or path.`);
    if (wanted.length > files.length) results.push(`... only the first ${files.length} of ${wanted.length} files were searched. Give a path or file_glob.`);
    return results.join('\n');
  }

  private checkNewPath(path: string): void {
    const parts = path.split('/');
    for (let i = 1; i < parts.length; i++) {
      const parent = parts.slice(0, i).join('/');
      if (this.exists(parent) || (this.taken.has(parent) && !this.files.has(parent))) throw new ToolError(`${parent} is not a folder.`);
    }
    if (this.taken.has(path) && !this.files.has(path)) throw new ToolError(`${path} is a link or submodule and cannot be changed here.`);
    const current = [...this.files.keys(), ...Object.keys(this.state.overlay)];
    if (current.some((other) => other.startsWith(`${path}/`) && this.exists(other))) throw new ToolError(`${path} is a folder.`);
  }

  async prepare(tool: string, args: Record<string, unknown>, signal?: AbortSignal): Promise<Change> {
    const path = resolvePath(args.path);
    if (tool === 'write_file') {
      if (typeof args.content !== 'string') throw new ToolError('content must be text.');
      this.checkNewPath(path);
      const old = this.exists(path) ? await this.load(path, signal) : null;
      let text = args.content.replace(/\r\n/g, '\n');
      if (old?.includes('\r\n')) text = text.replace(/\n/g, '\r\n');
      if (old === text) throw new ToolError('The file already has exactly this content.');
      return { path, old, new: text };
    }
    const old = await this.load(path, signal);
    if (tool === 'delete_file') return { path, old, new: null };
    if (typeof args.old_text !== 'string' || typeof args.new_text !== 'string') throw new ToolError('old_text and new_text must be text.');
    const crlf = old.includes('\r\n');
    const text = old.replace(/\r\n/g, '\n');
    const from = args.old_text.replace(/\r\n/g, '\n');
    const to = args.new_text.replace(/\r\n/g, '\n');
    if (!from) throw new ToolError('old_text is empty. Use write_file to create or replace a whole file.');
    const pieces = text.split(from);
    const count = pieces.length - 1;
    if (!count) throw new ToolError('old_text was not found. Read the file again and copy the text exactly, including spaces and indentation.');
    if (count > 1 && !truthy(args.replace_all)) {
      throw new ToolError(`old_text matches ${count} places. Add more surrounding lines to make it unique, or set replace_all to true.`);
    }
    let next = pieces.join(to);
    if (next === text) throw new ToolError('That edit would not change the file.');
    if (crlf) next = next.replace(/\n/g, '\r\n');
    return { path, old, new: next };
  }

  private set(path: string, text: string | null, original: string | null | undefined): void {
    const overlay = { ...this.state.overlay };
    if (text === null && !this.files.has(path)) delete overlay[path];
    else if (original !== undefined && text === original) delete overlay[path];
    else overlay[path] = text;
    this.state = { ...this.state, overlay };
  }

  async apply(change: Change): Promise<void> {
    const current = this.exists(change.path) ? await this.load(change.path) : null;
    if (current !== change.old) throw new ToolError(`${change.path} changed in the meantime. Read it again.`);
    const original = this.files.has(change.path) ? await this.original(change.path) : null;
    this.set(change.path, change.new, original);
    this.state = { ...this.state, undo: [...this.state.undo, change] };
  }

  /** Take back the last applied change. */
  async undo(): Promise<Change | null> {
    const last = this.state.undo[this.state.undo.length - 1];
    if (!last) return null;
    const original = this.files.has(last.path) ? await this.original(last.path) : null;
    this.set(last.path, last.old, original);
    this.state = { ...this.state, undo: this.state.undo.slice(0, -1) };
    return last;
  }

  /** Put one file back to how it is on GitHub. */
  revert(path: string): void {
    const overlay = { ...this.state.overlay };
    delete overlay[path];
    this.state = { overlay, undo: this.state.undo.filter((change) => change.path !== path) };
  }

  /** One change per file, compared with GitHub. */
  async changes(): Promise<Change[]> {
    const out: Change[] = [];
    for (const path of Object.keys(this.state.overlay).sort()) {
      out.push({ path, old: this.files.has(path) ? await this.original(path) : null, new: this.state.overlay[path] });
    }
    return out;
  }

  /** A short outline for the AI, so it can go straight to the right file. */
  outline(maxChars = 4_000): string {
    const paths = this.paths();
    let text = '';
    for (const path of [...paths].sort((a, b) => a.split('/').length - b.split('/').length || (a < b ? -1 : 1))) {
      if (text.length + path.length + 1 > maxChars) return `${text}... and more files. Use list_files.`;
      text += `${path}\n`;
    }
    return text.trim();
  }
}

export { IGNORED_DIRS };
