// Rezervna kopija: šta ulazi u fajl i provera fajla pri vraćanju. API ključevi i GitHub token nikad ne ulaze.
export const KEYS = ['settings', 'tasks', 'datumi', 'kupovina', 'navike', 'racuni', 'ljudi', 'kanali', 'mesta', 'razgovor', 'istorija', 'troskovi', 'dnevnik', 'fokus', 'poeni', 'zapisi', 'voda', 'sabloni'] as const;
export type Store = { get: (k: string) => Promise<string | null>; set: (k: string, v: string) => Promise<unknown> };
export type Backup = { app: 'pregled'; v: 1; at: number; data: Record<string, unknown>; etcode: { settings: unknown; chats: Meta[]; full: Record<string, unknown> } };
type Meta = { id: string; updatedAt: number };
const LISTS = ['tasks', 'datumi', 'kupovina', 'navike', 'racuni', 'ljudi', 'kanali', 'razgovor', 'troskovi', 'zapisi', 'sabloni'];
const parse = (s: string | null) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const metas = (v: unknown): Meta[] => (Array.isArray(v) ? v.filter(c => object(c) && typeof c.id === 'string' && typeof c.updatedAt === 'number') as Meta[] : []);

export async function makeBackup(app: Store, etcode: Store, at: number): Promise<string> {
  const data: Record<string, unknown> = {}, full: Record<string, unknown> = {};
  for (const k of KEYS) { const v = parse(await app.get(k)); if (v !== null) data[k] = k === 'razgovor' && Array.isArray(v) ? v.filter(l => !l?.own) : v; } // odgovori o koracima i snu ostaju na telefonu
  const chats = metas(parse(await etcode.get('chats')));
  for (const c of chats) { const v = parse(await etcode.get(`chat:${c.id}`)); if (v) full[c.id] = v; }
  return JSON.stringify({ app: 'pregled', v: 1, at, data, etcode: { settings: parse(await etcode.get('settings')), chats: chats.filter(c => full[c.id]), full } } satisfies Backup);
}

/** null ako fajl nije ispravna kopija. Nepoznati delovi se preskaču. */
export function readBackup(text: string): Backup | null {
  const b = parse(text);
  if (!object(b) || b.app !== 'pregled' || b.v !== 1 || !object(b.data) || typeof b.at !== 'number') return null;
  const data: Record<string, unknown> = {};
  for (const k of KEYS) {
    const v = b.data[k]; if (v === undefined) continue;
    if (LISTS.includes(k) ? !Array.isArray(v) || !v.every(x => object(x) && x.id !== undefined) : !object(v)) return null;
    data[k] = v;
  }
  const e = object(b.etcode) ? b.etcode : {}, full = object(e.full) ? e.full : {};
  return { app: 'pregled', v: 1, at: b.at, data, etcode: { settings: object(e.settings) ? e.settings : null, chats: metas(e.chats).filter(c => object(full[c.id])), full } };
}

/** Podaci Pregleda se zamenjuju, a Etcode razgovori spajaju: ostaje noviji, a onaj kog nema u kopiji se ne briše. */
export async function restoreBackup(b: Backup, app: Store, etcode: Store): Promise<void> {
  const chats = new Map(metas(parse(await etcode.get('chats'))).map(c => [c.id, c]));
  for (const c of b.etcode.chats) if ((chats.get(c.id)?.updatedAt ?? -1) < c.updatedAt) { await etcode.set(`chat:${c.id}`, JSON.stringify(b.etcode.full[c.id])); chats.set(c.id, c); }
  await etcode.set('chats', JSON.stringify([...chats.values()].sort((x, y) => y.updatedAt - x.updatedAt)));
  if (b.etcode.settings) await etcode.set('settings', JSON.stringify(b.etcode.settings));
  for (const [k, v] of Object.entries(b.data)) await app.set(k, JSON.stringify(v));
}
export const summary = (b: Backup) => ({ tasks: (b.data.tasks as unknown[] | undefined)?.length ?? 0, chats: b.etcode.chats.length });
