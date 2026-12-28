import type { FileSource, TreeFile } from '../core/workspace.ts';
import { Workspace } from '../core/workspace.ts';

export function workspace(files: Record<string, string>, extra: TreeFile[] = []) {
  const tree = Object.entries(files).map(([path, text]) => ({ path, sha: path, size: text.length, mode: '100644' }));
  const reads: string[] = [];
  const source: FileSource = {
    read: async (file) => (reads.push(file.path), files[file.path]),
    readMany: async (list) => (list.forEach((f) => reads.push(f.path)), new Map(list.map((f) => [f.path, files[f.path]]))),
  };
  return Object.assign(new Workspace([...tree, ...extra], source), { reads });
}

/** A streaming response, cut into awkward pieces to test the parser. */
export function stream(events: unknown[], options: { status?: number; headers?: Record<string, string> } = {}) {
  const text = events.map((e) => `data: ${typeof e === 'string' ? e : JSON.stringify(e)}\r\n\r\n`).join('');
  const bytes = new TextEncoder().encode(text);
  const body = new ReadableStream({
    start(controller) {
      for (let i = 0; i < bytes.length; i += 7) controller.enqueue(bytes.slice(i, i + 7));
      controller.close();
    },
  });
  return new Response(body, { status: options.status ?? 200, headers: options.headers });
}
