// Redosled kartica na pregledu. Dok ga korisnik ne promeni, obaveze za dan stoje odmah ispod onoga što je sledeće. Čista logika.
import type { CardId } from './brief.ts';

/** Kartice koje se ne uključuju u Sadržaju imaju svoje oznake i stoje na svom mestu. */
export type BlockId = CardId | 'fokus' | 'poruke' | 'posao' | 'padavine' | 'promena' | 'vazduh' | 'ostalo';
/** Redom kako se vide. `ostalo` su put, ljudi, muzika i video, koji su jedan blok. */
export const ORDER: BlockId[] = ['fokus', 'sledece', 'alarm', 'ai', 'padavine', 'vazduh', 'rezime', 'posao', 'obaveze', 'poruke', 'danas', 'navike', 'lekovi', 'ceka', 'racuni', 'slozi', 'moji', 'zdravlje', 'voda', 'brojaci', 'dnevnik', 'niz', 'troskovi', 'izvestaj', 'nedelja', 'datum', 'promena', 'ostalo', 'vesti'];
/** Šta može da se premešta. Ostalo prati svoju karticu ili je uvek na vrhu, jer je trenutno važno. */
export const MOVABLE: BlockId[] = ORDER.filter(k => !['fokus', 'poruke', 'posao', 'padavine', 'vazduh', 'promena', 'alarm', 'rezime'].includes(k));
/** Uz koju karticu iz spiska ide ona koja se ne premešta. */
const WITH: Partial<Record<BlockId, BlockId>> = { alarm: 'sledece', padavine: 'ai', vazduh: 'ai', rezime: 'obaveze', posao: 'obaveze', poruke: 'obaveze', promena: 'datum' };
/** Sačuvani redosled, dopunjen karticama koje su stigle sa novom verzijom: svaka ide iza one iza koje stoji u redosledu aplikacije. */
export function full(own: string[] | undefined): BlockId[] {
  const out = [...new Set((own ?? []).filter((k): k is BlockId => (MOVABLE as string[]).includes(k)))]; if (!out.length) return [...MOVABLE];
  for (const [i, k] of MOVABLE.entries()) if (!out.includes(k)) { const before = MOVABLE.slice(0, i).reverse().find(q => out.includes(q)); out.splice(before ? out.indexOf(before) + 1 : 0, 0, k); }
  return out;
}
export function arrange<T extends { id: BlockId }>(blocks: T[], own: string[] | undefined): T[] {
  const place = (() => { if (!own?.length) return (k: BlockId) => ORDER.indexOf(k); const l = full(own); return (k: BlockId) => { if (k === 'fokus') return -1; const main = WITH[k]; return main ? l.indexOf(main) + (ORDER.indexOf(k) < ORDER.indexOf(main) ? -0.5 : 0.5) + ORDER.indexOf(k) / 1000 : l.indexOf(k); }; })();
  return blocks.map((b, i) => ({ b, i, at: place(b.id) })).sort((a, c) => a.at - c.at || a.i - c.i).map(q => q.b);
}
/** Pomera među vidljivima, pa preskače kartice koje su isključene. */
export function shift(own: string[] | undefined, k: BlockId, by: -1 | 1 | 'vrh', seen: BlockId[]): BlockId[] {
  const l = full(own), rest = l.filter(q => q !== k), on = l.filter(q => seen.includes(q)), at = on.indexOf(k); if (at < 0) return l;
  if (by === 'vrh') return [k, ...rest]; const next = on[at + by]; if (!next) return l; rest.splice(rest.indexOf(next) + (by > 0 ? 1 : 0), 0, k); return rest;
}
