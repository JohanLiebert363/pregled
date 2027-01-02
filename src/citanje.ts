// Prvo čitanje sačuvane vrednosti. „Nije pročitano" nikad ne sme da izgleda kao „prazno": prazan spisak bi se upisao preko pravog, a uz usklađivanje i obrisao sve sa servera.
export type Disk = { get: (k: string) => Promise<string | null>; set: (k: string, v: string) => Promise<unknown> };
/** `safe`: sme da se upisuje. `broken`: zapis je bio oštećen, sklonjen je u kopiju i kreće se ispočetka. */
export type Opened<T> = { v: T; safe: boolean; broken: boolean };
const TRIES = 3, pause = (ms: number) => new Promise<void>(done => setTimeout(done, ms));

export function parseStored<T>(s: string | null, initial: T): T {
  if (!s) return initial;
  const v = JSON.parse(s);
  if (!v || typeof v !== 'object' || Array.isArray(v) || !initial || typeof initial !== 'object') return v;
  // Ono što je dodato u novoj verziji nije u starim podešavanjima, ni unutar njihovih delova.
  const part = (x: unknown): x is object => !!x && typeof x === 'object' && !Array.isArray(x), out = { ...initial, ...v };
  for (const [k, d] of Object.entries(initial)) if (part(d) && part(v[k])) (out as Record<string, unknown>)[k] = { ...d, ...v[k] }; else if (Array.isArray(d) && !Array.isArray(v[k])) (out as Record<string, unknown>)[k] = d;
  return out;
}
export async function openStored<T>(disk: Disk, key: string, initial: T, wait = pause): Promise<Opened<T>> {
  let raw: string | null = null;
  for (let i = 1; ; i++) try { raw = await disk.get(key); break; } catch { if (i === TRIES) return { v: initial, safe: false, broken: false }; await wait(200 * i); }
  try { return { v: parseStored(raw, initial), safe: true, broken: false }; }
  catch { try { await disk.set(`${key}.osteceno`, raw!); return { v: initial, safe: true, broken: true }; } catch { return { v: initial, safe: false, broken: false }; } }
}
