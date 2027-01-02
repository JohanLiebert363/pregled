// Barkod i QR kod, nacrtani na telefonu. Čista logika, bez interneta i bez biblioteke.
/** Cifra provere za EAN-13 i EAN-8. */
export const checkDigit = (d: string): number => (10 - ([...d].reverse().reduce((a, c, i) => a + +c * (i % 2 ? 1 : 3), 0) % 10)) % 10;
const good = (d: string) => checkDigit(d.slice(0, -1)) === +d.at(-1)!;
export type Made = { kind: 'ean13' | 'ean8' | 'code128'; /** Linije: naizmenično crna i bela, prva je crna. */ bars: number[]; text: string };
const L = ['3211', '2221', '2122', '1411', '1132', '1231', '1114', '1312', '1213', '3112'], FIRST = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
const nums = (s: string) => [...s].map(Number), back = (s: string) => [...s].reverse().join('');
const ean = (left: string, right: string, how: string) => [1, 1, 1, ...[...left].flatMap((c, i) => nums(how[i] === 'G' ? back(L[+c]) : L[+c])), 1, 1, 1, 1, 1, ...[...right].flatMap(c => nums(L[+c])), 1, 1, 1];
// Leva polovina EAN koda počinje belim, pa se linije nastavljaju na ivicu bez dodatka.
const WIDE = '212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112'.split(' ');
/** Niz vrednosti za Code 128. Duži nizovi cifara idu po dve, pa je kod kraći i lakši za čitač. */
export function code128(t: string): number[] {
  const out: number[] = []; let i = 0, set: 'B' | 'C' | '' = '';
  while (i < t.length) {
    const run = t.slice(i).match(/^\d+/)?.[0].length ?? 0, pairs = run - (run % 2);
    if (set !== 'C' && pairs >= (i === 0 || i + run === t.length ? 4 : 6) && !(set === 'B' && run % 2)) { out.push(set ? 99 : 105); set = 'C'; }
    else if (set !== 'C' && !set) { out.push(104); set = 'B'; }
    else if (set === 'C' && run < 2) { out.push(100); set = 'B'; }
    if (set === 'C') { out.push(+t.slice(i, i + 2)); i += 2; } else { out.push(t.charCodeAt(i) - 32); i++; }
  }
  return [...out, out.reduce((a, v, n) => a + v * Math.max(1, n), 0) % 103, 106];
}
/** Broj sa kartice u linije. `null` kad ima slova koja barkod ne može da nosi. */
export function barcode(input: string): Made | null {
  const t = input.trim(), d = t.replace(/[\s-]/g, '');
  if (/^\d{13}$/.test(d) && good(d)) return { kind: 'ean13', bars: ean(d.slice(1, 7), d.slice(7), FIRST[+d[0]]), text: d };
  if (/^\d{12}$/.test(d) && good(d)) return { kind: 'ean13', bars: ean(d.slice(0, 6), d.slice(6), FIRST[0]), text: d };
  if (/^\d{8}$/.test(d) && good(d)) return { kind: 'ean8', bars: ean(d.slice(0, 4), d.slice(4), 'LLLL'), text: d };
  const s = /^[\d\s-]+$/.test(t) ? d : t; return s && s.length <= 48 && /^[ -~]+$/.test(s) ? { kind: 'code128', bars: code128(s).flatMap(v => nums(WIDE[v])), text: s } : null;
}
/** Trinaest cifara sa pogrešnom poslednjom je skoro uvek greška u kucanju. */
export const looksWrong = (input: string) => { const d = input.replace(/[\s-]/g, ''); return /^\d{13}$/.test(d) && !good(d); };
/** Crne linije kao jedna SVG putanja, širine jednake zbiru. */
export function barPath(bars: number[]): { d: string; w: number } { let x = 0; const d = bars.map((n, i) => { const at = x; x += n; return i % 2 ? '' : `M${at} 0h${n}v1h${-n}z`; }).join(''); return { d, w: x }; }

// QR kod, nivo M: čita se i kad je petnaestak posto zaklonjeno.
const ECC = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26], BLOCKS = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16];
const raw = (v: number) => { let n = (16 * v + 128) * v + 64; if (v > 1) { const a = Math.floor(v / 7) + 2; n -= (25 * a - 10) * a - 55; if (v > 6) n -= 36; } return n; };
const room = (v: number) => Math.floor(raw(v) / 8) - ECC[v - 1] * BLOCKS[v - 1];
const mul = (a: number, b: number) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((b >>> i) & 1) * a; } return z; };
const divisor = (n: number) => { const r = Array(n - 1).fill(0).concat(1); let root = 1; for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) { r[j] = mul(r[j], root); if (j + 1 < n) r[j] ^= r[j + 1]; } root = mul(root, 2); } return r as number[]; };
const rest = (data: number[], div: number[]) => { const r: number[] = div.map(() => 0); for (const b of data) { const k = b ^ r.shift()!; r.push(0); div.forEach((c, i) => { r[i] ^= mul(c, k); }); } return r; };
/** UTF-8. Pola emodžija, koliko stigne usred kucanja, ne obara prozor. */
const bytes = (t: string): number[] => { try { return [...encodeURIComponent(t).matchAll(/%(..)|(.)/g)].map(m => (m[1] ? parseInt(m[1], 16) : m[2].charCodeAt(0))); } catch { return []; } };
/** Koliko bajtova staje u najveći kod koji crtamo. */
export const QR_MAX = room(20) - 3;
/** Kvadrat crnih i belih polja, ili `null` kad je tekst predug. */
export function qr(text: string): boolean[][] | null {
  const body = bytes(text); if (!body.length || body.length > QR_MAX) return null;
  const v = Array.from({ length: 20 }, (_, i) => i + 1).find(n => room(n) * 8 >= 4 + (n < 10 ? 8 : 16) + body.length * 8)!, size = v * 4 + 17, bits: number[] = [], put = (x: number, n: number) => { for (let i = n - 1; i >= 0; i--) bits.push((x >>> i) & 1); };
  put(4, 4); put(body.length, v < 10 ? 8 : 16); body.forEach(b => put(b, 8)); const cap = room(v) * 8; put(0, Math.min(4, cap - bits.length)); put(0, (8 - (bits.length % 8)) % 8); for (let p = 0xec; bits.length < cap; p ^= 0xec ^ 0x11) put(p, 8);
  const data = Array.from({ length: cap / 8 }, (_, i) => bits.slice(i * 8, i * 8 + 8).reduce((a, b) => a * 2 + b, 0)), nb = BLOCKS[v - 1], el = ECC[v - 1], total = Math.floor(raw(v) / 8), short = nb - (total % nb), len = Math.floor(total / nb), div = divisor(el), blocks: { d: number[]; e: number[] }[] = [];
  for (let i = 0, k = 0; i < nb; i++) { const d = data.slice(k, k + len - el + (i < short ? 0 : 1)); k += d.length; blocks.push({ d, e: rest(d, div) }); }
  const all: number[] = []; for (let i = 0; i <= len - el; i++) for (const b of blocks) if (i < b.d.length) all.push(b.d[i]); for (let i = 0; i < el; i++) for (const b of blocks) all.push(b.e[i]);
  const m: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false)), fixed: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false)), set = (x: number, y: number, on: boolean) => { if (x >= 0 && y >= 0 && x < size && y < size) { m[y][x] = on; fixed[y][x] = true; } };
  for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const q = Math.max(Math.abs(dx), Math.abs(dy)); set(cx + dx, cy + dy, q !== 2 && q !== 4); }
  const na = v === 1 ? 0 : Math.floor(v / 7) + 2, step = Math.ceil((v * 4 + 4) / (na * 2 - 2)) * 2, al = na ? [6, ...Array.from({ length: na - 1 }, (_, i) => size - 7 - i * step).reverse()] : [];
  al.forEach((y, i) => al.forEach((x, j) => { if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
  const format = (mask: number) => { let r = mask; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const b = ((mask << 10) | r) ^ 0x5412, on = (i: number) => ((b >>> i) & 1) === 1; for (let i = 0; i <= 5; i++) set(8, i, on(i)); set(8, 7, on(6)); set(8, 8, on(7)); set(7, 8, on(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, on(i)); for (let i = 0; i < 8; i++) set(size - 1 - i, 8, on(i)); for (let i = 8; i < 15; i++) set(8, size - 15 + i, on(i)); set(8, size - 8, true); };
  format(0);
  if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25); const b = (v << 12) | r; for (let i = 0; i < 18; i++) { const on = ((b >>> i) & 1) === 1, a = size - 11 + (i % 3), c = Math.floor(i / 3); set(a, c, on); set(c, a, on); } }
  for (let i = 0, right = size - 1; right >= 1; right -= 2) { if (right === 6) right = 5; for (let n = 0; n < size; n++) for (let j = 0; j < 2; j++) { const x = right - j, y = ((right + 1) & 2) === 0 ? size - 1 - n : n; if (!fixed[y][x] && i < all.length * 8) { m[y][x] = ((all[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; } } }
  const flip = (k: number) => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fixed[y][x] && [(x + y) % 2, y % 2, x % 3, (x + y) % 3, (Math.floor(x / 3) + Math.floor(y / 2)) % 2, ((x * y) % 2) + ((x * y) % 3), (((x * y) % 2) + ((x * y) % 3)) % 2, (((x + y) % 2) + ((x * y) % 3)) % 2][k] === 0) m[y][x] = !m[y][x]; };
  let top = 0, least = Infinity; for (let k = 0; k < 8; k++) { flip(k); format(k); const p = penalty(m); if (p < least) { least = p; top = k; } flip(k); }
  flip(top); format(top); return m;
}
/** Što manje, to lakše za čitač: bez dugih nizova, velikih mrlja i lažnih uglova. */
function penalty(m: boolean[][]): number {
  const n = m.length; let p = 0, dark = 0; const col = m.map((_, x) => m.map(r => r[x]));
  for (const l of [...m, ...col]) { const s = l.map(q => (q ? '1' : '0')).join(''); for (const r of s.match(/1{5,}|0{5,}/g) ?? []) p += r.length - 2; for (let i = 0; i + 11 <= n; i++) { const w = s.slice(i, i + 11); if (w === '10111010000' || w === '00001011101') p += 40; } }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (m[y][x]) dark++; if (x && y && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x] && m[y][x] === m[y - 1][x - 1]) p += 3; }
  return p + Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10;
}
export const qrPath = (m: boolean[][]): string => m.flatMap((r, y) => [...r.map(q => (q ? '1' : '0')).join('').matchAll(/1+/g)].map(q => `M${q.index} ${y}h${q[0].length}v1h${-q[0].length}z`)).join('');

const safe = (t: string) => t.replace(/([\\;,:"])/g, '\\$1');
export const wifiText = (name: string, pass: string) => `WIFI:T:${pass ? 'WPA' : 'nopass'};S:${safe(name.trim())};${pass ? `P:${safe(pass)};` : ''};`;
export const contactText = (name: string, phone: string, mail = '') => ['BEGIN:VCARD', 'VERSION:3.0', `N:${name.trim().replace(/([\\;,])/g, '\\$1')}`, `FN:${name.trim().replace(/([\\;,])/g, '\\$1')}`, phone.trim() && `TEL:${phone.trim()}`, mail.trim() && `EMAIL:${mail.trim()}`, 'END:VCARD'].filter(Boolean).join('\n');
/** „example.com” postaje veza, običan tekst ostaje tekst. */
export const linkText = (t: string) => (/^(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}(?:\/\S*)?$/i.test(t.trim()) ? `https://${t.trim()}` : t.trim());

export type Club = { id: string; name: string; code: string; qr?: boolean; /** Redni broj boje. */ c: number; /** Kad je poslednji put pokazana. */ used?: number };
export type Clubs = { list: Club[] };
export type Codes = { list: { id: string; title: string; text: string; kind: 'wifi' | 'kontakt' | 'tekst' }[] };
export const KLUB = 'klub', QR = 'qr', NO_CLUBS: Clubs = { list: [] }, NO_CODES: Codes = { list: [] };
/** Ona koja se najskorije koristila je prva, jer je kasa obično ista. */
export const byUse = (v: Clubs): Club[] => [...v.list].sort((a, b) => (b.used ?? 0) - (a.used ?? 0) || a.name.localeCompare(b.name));
