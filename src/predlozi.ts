// Čitanje odgovora AI-ja: predložene radnje i izabrane vesti. Čista logika, bez React-a.
import { understand } from './assistant.ts';
import { dayKey } from './brief.ts';

export type Pick = { i: number; why: string };
const LINE = /^[\s*>-]*KOMANDA\s*:[\s*]*(.+?)[\s*]*$/i;

/** Zadržava samo radnje koje aplikacija ume da izvrši. Otvaranje drugih aplikacija AI ne sme da predloži. */
export function splitCommands(text: string, now = new Date()): { say: string; commands: string[] } {
  const commands: string[] = [], say: string[] = [];
  for (const line of text.split('\n')) {
    const c = LINE.exec(line)?.[1].replace(/^["„“”«]+|["„“”«».]+$/g, '').trim();
    if (c === undefined) { say.push(line); continue; }
    const a = understand(c, now, dayKey(now));
    const can = a && (a.id === 'alarm' ? a.at : a.id === 'zapisi' ? a.task : a.id === 'kupi' ? a.items.length : a.id === 'datum' && a.date);
    if (can && !commands.includes(c)) commands.push(c);
  }
  return { say: say.join('\n').trim(), commands: commands.slice(0, 2) };
}

/** Odgovor koji još stiže, bez redova sa radnjama, i bez reda koji tek počinje kao takav. */
export const sayLive = (text: string): string => text.split('\n').filter((l, i, all) => !/^[\s*>-]*KOMANDA\s*:/i.test(l) && !(i === all.length - 1 && /^[\s*>-]*K(O(M(A(N(DA?)?)?)?)?)?\s*$/.test(l))).join('\n').trim();

export function readPicks(text: string, count: number): Pick[] {
  const out: Pick[] = [];
  for (const line of text.split('\n')) {
    const m = /^\D{0,4}(\d{1,3})\s*[:.)-]\s*(.+)$/.exec(line.trim()), i = m ? +m[1] - 1 : -1;
    if (m && i >= 0 && i < count && !out.some(p => p.i === i)) out.push({ i, why: m[2].replace(/\*+/g, '').trim() });
  }
  return out.slice(0, 3);
}
