import type { Change } from './types.ts';

export interface DiffLine {
  kind: 'add' | 'del' | 'same' | 'gap';
  text: string;
}

function split(text: string | null): string[] {
  if (!text) return [];
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  if (lines[lines.length - 1] === '') lines.pop();
  return lines;
}

const MAX_CELLS = 4_000_000;

function lineDiff(a: string[], b: string[]): DiffLine[] {
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--;
    endB--;
  }
  const out: DiffLine[] = a.slice(0, start).map((text) => ({ kind: 'same', text }));
  const n = endA - start;
  const m = endB - start;
  if (n * m > MAX_CELLS) {
    // Too big to compare line by line on a phone: show the block as replaced.
    for (let i = start; i < endA; i++) out.push({ kind: 'del', text: a[i] });
    for (let j = start; j < endB; j++) out.push({ kind: 'add', text: b[j] });
  } else {
    const width = m + 1;
    const table = new Uint32Array((n + 1) * width);
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        table[i * width + j] =
          a[start + i] === b[start + j]
            ? table[(i + 1) * width + j + 1] + 1
            : Math.max(table[(i + 1) * width + j], table[i * width + j + 1]);
      }
    }
    let i = 0;
    let j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && a[start + i] === b[start + j]) {
        out.push({ kind: 'same', text: a[start + i] });
        i++;
        j++;
      } else if (i < n && (j >= m || table[(i + 1) * width + j] >= table[i * width + j + 1])) {
        out.push({ kind: 'del', text: a[start + i++] });
      } else {
        out.push({ kind: 'add', text: b[start + j++] });
      }
    }
  }
  for (let i = endA; i < a.length; i++) out.push({ kind: 'same', text: a[i] });
  return out;
}

/** The changed lines with a little context. A "gap" line stands for unchanged lines that are left out. */
export function diffChange(change: Change, context = 3): DiffLine[] {
  const lines = lineDiff(split(change.old), split(change.new));
  const keep = new Array<boolean>(lines.length).fill(false);
  lines.forEach((line, index) => {
    if (line.kind === 'same') return;
    for (let k = Math.max(0, index - context); k <= Math.min(lines.length - 1, index + context); k++) keep[k] = true;
  });
  const out: DiffLine[] = [];
  let skipped = 0;
  lines.forEach((line, index) => {
    if (keep[index]) {
      if (skipped) out.push({ kind: 'gap', text: `${skipped} unchanged line${skipped === 1 ? '' : 's'}` });
      skipped = 0;
      out.push(line);
    } else skipped++;
  });
  if (skipped && out.length) out.push({ kind: 'gap', text: `${skipped} unchanged line${skipped === 1 ? '' : 's'}` });
  return out;
}

export function diffStats(change: Change): { added: number; removed: number } {
  let added = 0;
  let removed = 0;
  for (const line of diffChange(change, 0)) {
    if (line.kind === 'add') added++;
    if (line.kind === 'del') removed++;
  }
  return { added, removed };
}

export function diffText(change: Change): string {
  const mark = { add: '+', del: '-', same: ' ', gap: '@@ ' };
  const from = change.old === null ? '/dev/null' : `a/${change.path}`;
  const to = change.new === null ? '/dev/null' : `b/${change.path}`;
  return [`--- ${from}`, `+++ ${to}`, ...diffChange(change).map((line) => mark[line.kind] + line.text)].join('\n');
}

export function changeKind(change: Change): 'create' | 'delete' | 'edit' {
  return change.old === null ? 'create' : change.new === null ? 'delete' : 'edit';
}

export function changeSummary(change: Change): string {
  const { added, removed } = diffStats(change);
  const verb = { create: 'Created', delete: 'Deleted', edit: 'Edited' }[changeKind(change)];
  return `${verb} ${change.path} (+${added} -${removed})`;
}
