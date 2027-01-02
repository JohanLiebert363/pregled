// Rezervna kopija: šta ulazi u fajl i provera fajla pri vraćanju. API ključevi i GitHub token nikad ne ulaze.
export const KEYS = ['settings', 'tasks', 'datumi', 'kupovina', 'navike', 'racuni', 'ljudi', 'kanali', 'mesta', 'razgovor', 'istorija', 'troskovi', 'dnevnik', 'fokus', 'poeni', 'zapisi', 'voda', 'sabloni', 'danas', 'basta', 'energija', 'kofein', 'lekovi', 'trening', 'ciljevi', 'brojaci', 'igre', 'horoskop', 'ciklus', 'hrana', 'matrica', 'dugovi', 'kartice', 'post', 'smene', 'casovi', 'meni', 'poslednji', 'ostava', 'ocene', 'pismo', 'odluka', 'rutine', 'znacke', 'pretplate', 'nedelja', 'putovanja', 'pokloni', 'merenja', 'kucni', 'radno', 'stednja', 'kredit', 'dokumenta', 'odmor', 'tabla', 'proslava', 'klub', 'qr', 'plata', 'brojila', 'projekti', 'telo', 'crkva', 'prihodi', 'biljke', 'bez', 'pozajmljeno', 'krug', 'pametne', 'slobodan', 'jednom', 'kupljeno', 'probano', 'hitno', 'svet', 'beba', 'ljubimci', 'alati', 'pakovanje', 'auto', 'garancije', 'disanje', 'izazovi', 'tajmeri', 'zelje', 'gledam'] as const;
/** Sve se čita i upisuje odjednom, umesto poseban upit za svaki razgovor. */
export type Store = { read: (keys: string[]) => Promise<(string | null)[]>; write: (rows: [string, string][]) => Promise<unknown> };
export type Backup = { app: 'pregled'; v: 1; at: number; data: Record<string, unknown>; etcode: { settings: unknown; chats: Meta[]; full: Record<string, unknown> } };
type Meta = { id: string; updatedAt: number };
const LISTS = ['tasks', 'datumi', 'kupovina', 'navike', 'racuni', 'ljudi', 'kanali', 'razgovor', 'troskovi', 'zapisi', 'sabloni', 'ciljevi', 'brojaci'];
const parse = (s: string | null) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const metas = (v: unknown): Meta[] => (Array.isArray(v) ? v.filter(c => object(c) && typeof c.id === 'string' && typeof c.updatedAt === 'number') as Meta[] : []);

export async function makeBackup(app: Store, etcode: Store, at: number): Promise<string> {
  const data: Record<string, unknown> = {}, full: Record<string, unknown> = {};
  const saved = await app.read([...KEYS]);
  for (const [i, k] of KEYS.entries()) { const v = parse(saved[i]); if (v !== null) data[k] = k === 'razgovor' && Array.isArray(v) ? v.filter(l => !l?.own) : v; } // odgovori o koracima i snu ostaju na telefonu
  const [list, settings] = await etcode.read(['chats', 'settings']), chats = metas(parse(list)), texts = chats.length ? await etcode.read(chats.map(c => `chat:${c.id}`)) : [];
  chats.forEach((c, i) => { const v = parse(texts[i]); if (v) full[c.id] = v; });
  return JSON.stringify({ app: 'pregled', v: 1, at, data, etcode: { settings: parse(settings), chats: chats.filter(c => full[c.id]), full } } satisfies Backup);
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
  const chats = new Map(metas(parse((await etcode.read(['chats']))[0])).map(c => [c.id, c])), rows: [string, string][] = [];
  for (const c of b.etcode.chats) if ((chats.get(c.id)?.updatedAt ?? -1) < c.updatedAt) { rows.push([`chat:${c.id}`, JSON.stringify(b.etcode.full[c.id])]); chats.set(c.id, c); }
  rows.push(['chats', JSON.stringify([...chats.values()].sort((x, y) => y.updatedAt - x.updatedAt))]);
  if (b.etcode.settings) rows.push(['settings', JSON.stringify(b.etcode.settings)]);
  await etcode.write(rows);
  const own = Object.entries(b.data).map(([k, v]): [string, string] => [k, JSON.stringify(v)]); if (own.length) await app.write(own);
}
export const summary = (b: Backup) => ({ tasks: (b.data.tasks as unknown[] | undefined)?.length ?? 0, chats: b.etcode.chats.length });
