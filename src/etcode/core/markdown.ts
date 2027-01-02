export type Inline = { kind: 'text' | 'bold' | 'italic' | 'code'; text: string } | { kind: 'link'; text: string; url: string };
export type Block =
  | { kind: 'paragraph' | 'quote'; inline: Inline[] }
  | { kind: 'heading'; level: number; inline: Inline[] }
  | { kind: 'item'; marker: string; depth: number; inline: Inline[] }
  | { kind: 'code'; language: string; text: string }
  | { kind: 'table'; text: string }
  | { kind: 'rule' };

export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  const rx = /(`+)([\s\S]+?)\1(?!`)|\*\*([^\n]+?)\*\*|__([^\n]+?)__|\*([^\s*][^*\n]*?)\*|(?<![\w])_([^\s_][^_\n]*?)_(?![\w])|\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g;
  let last = 0;
  for (const m of text.matchAll(rx)) {
    if (m.index! > last) out.push({ kind: 'text', text: text.slice(last, m.index) });
    if (m[2] !== undefined) out.push({ kind: 'code', text: m[2] });
    else if (m[3] ?? m[4]) out.push({ kind: 'bold', text: (m[3] ?? m[4]).replace(/`/g, '') });
    else if (m[5] ?? m[6]) out.push({ kind: 'italic', text: m[5] ?? m[6] });
    else out.push({ kind: 'link', text: m[7].replace(/`/g, ''), url: m[8] });
    last = m.index! + m[0].length;
  }
  if (last < text.length) out.push({ kind: 'text', text: text.slice(last) });
  return out;
}

/** The part of Markdown that AI replies use. Unfinished code blocks are fine, because replies arrive in pieces. */
export function parseMarkdown(source: string): Block[] {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) blocks.push({ kind: 'paragraph', inline: parseInline(paragraph.join('\n')) });
    paragraph = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fence = /^(\s*)(`{3,}|~{3,})\s*([^\s`]*)/.exec(line);
    if (fence) {
      flush();
      const code: string[] = [];
      for (i++; i < lines.length; i++) {
        const text = lines[i].trim();
        if (text.startsWith(fence[2]) && !text.replaceAll(fence[2][0], '')) break;
        code.push(lines[i].startsWith(fence[1]) ? lines[i].slice(fence[1].length) : lines[i]);
      }
      blocks.push({ kind: 'code', language: fence[3], text: code.join('\n') });
      continue;
    }
    const heading = /^(#{1,6})\s+(.+?)\s*#*$/.exec(line);
    const item = /^(\s*)([-*+]|\d{1,3}[.)])\s+(.*)$/.exec(line);
    if (!line.trim()) flush();
    else if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
      flush();
      blocks.push({ kind: 'rule' });
    } else if (heading) {
      flush();
      blocks.push({ kind: 'heading', level: heading[1].length, inline: parseInline(heading[2]) });
    } else if (item) {
      flush();
      const marker = /\d/.test(item[2]) ? item[2].replace(')', '.') : '•';
      blocks.push({ kind: 'item', marker, depth: Math.min(3, Math.floor(item[1].length / 2)), inline: parseInline(item[3]) });
    } else if (/^\s*>/.test(line)) {
      flush();
      blocks.push({ kind: 'quote', inline: parseInline(line.replace(/^\s*>\s?/, '')) });
    } else if (/^\s*\|.*\|\s*$/.test(line)) {
      flush();
      const rows = [line.trim()];
      while (i + 1 < lines.length && /^\s*\|.*\|\s*$/.test(lines[i + 1])) rows.push(lines[++i].trim());
      const cells = rows.map((row) => row.slice(1, -1).split('|').map((cell) => cell.trim()));
      const body = cells.filter((row) => !row.every((cell) => /^:?-+:?$/.test(cell)));
      const widths = body.reduce<number[]>((w, row) => row.map((cell, c) => Math.max(w[c] ?? 0, cell.length)), []);
      blocks.push({ kind: 'table', text: body.map((row) => row.map((cell, c) => cell.padEnd(widths[c] ?? 0)).join('  ').trimEnd()).join('\n') });
    } else paragraph.push(line);
  }
  flush();
  return blocks;
}
