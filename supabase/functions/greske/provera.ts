// Prijava sme da ima samo ova polja i ove dužine. Sve ostalo se odbija ili izbacuje, jer je adresa javna.
export type Prijava = { vrsta: string; poruka: string; trag: string; deo: string; verzija: string; sistem: string; telefon: string };
const MAX: Record<keyof Prijava, number> = { vrsta: 10, poruka: 300, trag: 1500, deo: 400, verzija: 60, sistem: 60, telefon: 60 };
export const VELICINA = 16_000, NAJVISE = 5;
const LINE = /^[\w$.<>[\] ]{1,80}(?: [\w.-]+(?::\d+){1,2})?$/;
export function clean(body: unknown): Prijava[] | null {
  const list = (body as { greske?: unknown } | null)?.greske;
  if (!Array.isArray(list) || !list.length || list.length > NAJVISE) return null;
  const out: Prijava[] = [];
  for (const q of list) {
    const p = {} as Prijava;
    for (const k of Object.keys(MAX) as (keyof Prijava)[]) { const v = (q as Record<string, unknown> | null)?.[k]; if (typeof v !== 'string' || v.length > MAX[k] || /[\u0000-\u0008\u000b-\u001f\u007f]/.test(v)) return null; p[k] = v; }
    if (!/^(rusenje|ekran)$/.test(p.vrsta) || !p.poruka || !/^\d{1,3}(\.\d{1,3}){1,3}$/.test(p.verzija)) return null;
    if (![p.trag, p.deo].every((t) => !t || t.split('\n').every((l) => LINE.test(l)))) return null;
    out.push(p);
  }
  return out;
}
/** Ista greška je ona sa istom porukom i istim početkom traga. */
export async function mark(p: Prijava): Promise<string> {
  const raw = new TextEncoder().encode([p.vrsta, p.poruka, ...p.trag.split('\n').slice(0, 4)].join('\n'));
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256', raw))].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('');
}
