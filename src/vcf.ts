// Rođendani i godišnjice iz fajla sa kontaktima (.vcf). Ne treba dozvola za kontakte: fajl bira korisnik. Čista logika.
import type { Special } from './dates.ts';
import { tr } from './i18n.ts';

export type Found = { name: string; md: string; year?: number; kind: 'rodjendan' | 'godisnjica' };
/** „19980312”, „1998-03-12”, „--03-12” i „1998-03-12T00:00:00Z”. Godina 1604 kod Apple-a znači da godine nema. */
export function readDay(v: string): { md: string; year?: number } | null {
  const m = v.trim().match(/^(?:(\d{4})-?|--)(\d\d)-?(\d\d)(?:T.*)?$/); if (!m) return null; const y = m[1] ? +m[1] : undefined, mo = +m[2], d = +m[3];
  if (mo < 1 || mo > 12 || d < 1 || d > new Date(2028, mo, 0).getDate()) return null; return { md: `${m[2]}-${m[3]}`, ...(y && y > 1604 && { year: y }) };
}
const quoted = (s: string) => { const b: number[] = []; for (let i = 0; i < s.length; i++) { const h = s[i] === '=' && /^[\dA-F]{2}$/i.test(s.slice(i + 1, i + 3)); if (h) { b.push(parseInt(s.slice(i + 1, i + 3), 16)); i += 2; } else for (const q of new TextEncoder().encode(s[i])) b.push(q); } return new TextDecoder().decode(new Uint8Array(b)); };
export function readVcf(raw: string): Found[] | null {
  const text = raw.replace(/^\uFEFF/, '').trim(); if (!/^BEGIN:VCARD/i.test(text)) return null;
  // Stariji zapis: red koji se završava znakom = nastavlja se u sledećem.
  const rows = text.replace(/=\r?\n(?=[^\r\n])/g, '').replace(/\r?\n[ \t]/g, '').split(/\r?\n/), out = new Map<string, Found>(); let name = '', alt = '', got: Omit<Found, 'name'>[] = [];
  for (const r of rows) {
    const cut = r.indexOf(':'); if (cut < 0) continue; const [key, ...p] = r.slice(0, cut).split(';'), K = key.replace(/^.*\./, '').toUpperCase(), opts = p.join(';').toUpperCase(), rawV = r.slice(cut + 1), v = (/QUOTED-PRINTABLE/.test(opts) ? quoted(rawV) : rawV).trim(), plain = v.replace(/\\([,;\\])/g, '$1');
    if (K === 'BEGIN') { name = ''; alt = ''; got = []; } else if (K === 'FN') name = plain; else if (K === 'N') alt = v.split(/(?<!\\);/).slice(0, 2).reverse().map(x => x.replace(/\\(.)/g, '$1').trim()).filter(Boolean).join(' ');
    else if (K === 'BDAY' || K === 'ANNIVERSARY') { const d = readDay(v); if (d) got.push({ ...d, kind: K === 'BDAY' ? 'rodjendan' : 'godisnjica' }); }
    else if (K === 'X-ANDROID-CUSTOM' && /contact_event/.test(v)) { const q = v.split(';'), d = readDay(q[1] ?? ''), type = q[2]; if (d && (type === '3' || type === '1')) got.push({ ...d, kind: type === '3' ? 'rodjendan' : 'godisnjica' }); }
    else if (K === 'END') { const who = (name || alt).replace(/\s+/g, ' ').slice(0, 60); if (who) for (const g of got) out.set(`${who}|${g.kind}`, { name: who, ...g }); }
  }
  return [...out.values()].sort((a, b) => a.name.localeCompare(b.name));
}
export const titleOf = (f: Found) => (f.kind === 'rodjendan' ? tr`Rođendan: ${f.name}` : tr`Godišnjica: ${f.name}`);
/** Već upisano: isti dan i ime se vidi u nazivu, i kad je u padežu. */
export const known = (f: Found, list: Special[]) => { const stems = f.name.toLowerCase().split(' ').filter(w => w.length > 2).map(w => w.replace(/[aeiou]$/, '')); return list.some(s => s.md === f.md && s.title.toLowerCase().split(/[^\p{L}]+/u).some(w => stems.some(t => w.startsWith(t) && w.length - t.length <= 3))); };
export const toSpecial = (f: Found): Omit<Special, 'id'> => ({ title: titleOf(f), md: f.md, yearly: true, ...(f.year && { year: f.year }) });
