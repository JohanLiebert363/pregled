// Detalji uz obavezu: slobodan tekst, a adrese, brojevi i mejlovi iz njega mogu da se otvore. Čista logika.
/** Usklađivanje prima najviše 8000 bajtova po obavezi, pa detalji imaju granicu. */
export const MOST_INFO = 1500;
export type Link = { kind: 'veza' | 'mejl' | 'broj'; text: string; url: string };
export function linksIn(t: string): Link[] {
  const out = new Map<string, Link>(), put = (l: Link) => { if (out.size < 6 && !out.has(l.url)) out.set(l.url, l); };
  let rest = t.replace(/\b(?:https?:\/\/|www\.)[^\s<>"']+/gi, m => { const q = m.replace(/[.,;:!?)\]]+$/, ''), url = /^www/i.test(q) ? `https://${q}` : q; if (/^https?:\/\/[^/]+\.[^/]/i.test(url)) put({ kind: 'veza', text: url.replace(/^https?:\/\/(?:www\.)?/i, '').replace(/\/$/, '').slice(0, 40), url }); return ' '; });
  rest = rest.replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, m => { put({ kind: 'mejl', text: m, url: `mailto:${m}` }); return ' '; });
  // Datum, iznos i broj kartice nisu telefon: telefon počinje sa + ili 0.
  for (const m of rest.matchAll(/(?<![\d.,/])(?:\+\d|0\d)[\d\s/()-]{6,18}\d(?![\d.,]\d)/g)) { const n = m[0].replace(/[^\d+]/g, ''); if (n.replace('+', '').length >= 8 && n.length <= 16) put({ kind: 'broj', text: m[0].trim(), url: `tel:${n}` }); }
  return [...out.values()];
}
export const firstLine = (t?: string): string => t?.split('\n').find(l => l.trim())?.trim() ?? '';
export const cleanInfo = (t?: string): string | undefined => t?.replace(/\r/g, '').trim().slice(0, MOST_INFO) || undefined;
