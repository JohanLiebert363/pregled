// Dug tekst u više kratkih zapisa. Prvi zapis kaže koliko delova ima, pa se nepotpun upis prepozna.
const SIZE = 1800;
export function splitParts(v: string): { head: string; parts: string[] } {
  const parts = Array.from({ length: Math.ceil(v.length / SIZE) }, (_, i) => v.slice(i * SIZE, (i + 1) * SIZE));
  return { head: `${parts.length}:${v.length}`, parts };
}
export async function joinParts(head: string | null, get: (i: number) => Promise<string | null>): Promise<string | null> {
  const m = /^(\d+):(\d+)$/.exec(head ?? '');
  if (!m) return null;
  let out = '';
  for (let i = 0; i < +m[1]; i++) out += (await get(i)) ?? '';
  return out.length === +m[2] ? out : null;
}
