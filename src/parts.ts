// Dug tekst u više kratkih zapisa. Prvi zapis kaže koliko delova ima, pa se nepotpun upis prepozna.
const SIZE = 1800;
export function splitParts(v: string): { head: string; parts: string[] } {
  const parts = Array.from({ length: Math.ceil(v.length / SIZE) }, (_, i) => v.slice(i * SIZE, (i + 1) * SIZE));
  return { head: `${parts.length}:${v.length}`, parts };
}
export async function joinParts(head: string | null, get: (i: number) => Promise<string | null>): Promise<string | null> {
  const m = /^(\d+):(\d+)$/.exec(head ?? '');
  if (!m) return null;
  const out = (await Promise.all(Array.from({ length: +m[1] }, (_, i) => get(i)))).map(p => p ?? '').join('');
  return out.length === +m[2] ? out : null;
}
