/** Zaokruži na desetinu stepena. Null ako to nije mesto na Zemlji. */
export function spot(lat: string | null, lon: string | null): { lat: number; lon: number; key: string } | null {
  const one = (v: string | null, max: number) => (v && /^-?\d{1,3}(\.\d{1,8})?$/.test(v) && Math.abs(+v) <= max ? (Math.round(+v * 10) / 10 || 0).toFixed(1) : null), a = one(lat, 90), b = one(lon, 180);
  return a && b ? { lat: +a, lon: +b, key: `${a},${b}` } : null;
}
/** Kako se ime mesta poredi: malim slovima i bez kvačica. Isto radi i kolona `trazi` u tabeli `mesta_imena`. */
export const plain = (s: string): string => s.toLowerCase().replace(/đ/g, 'dj').replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
/** U spisku strana imena često nemaju kvačice. Ko upiše „beč”, vidi „Beč”, a ne „Bec”. */
export const shown = (found: string, asked: string): string => (plain(found) === plain(asked) && !/[^\x00-\x7f]/.test(found) && /[^\x00-\x7f]/.test(asked) ? asked.replace(/(^|[\s-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()) : found);
