// Odluka: točak koji bira umesto tebe, novčić i kocka. Čista logika, samo na telefonu.
export type Wheel = { id: string; name: string; of: string[] };
export type Wheels = { list: Wheel[] };
export const ODLUKA = 'odluka', NO_WHEELS: Wheels = { list: [] }, MOST = 12;
export const HUES = ['#E4F91C', '#8F7BFF', '#5FCFA2', '#FF9B62', '#7FB2FF', '#FF8FC7', '#FFC22E', '#4FD1E0', '#C6A0FF', '#A5E06B', '#FF7D7D', '#9FB4C8'];
/** „Pica, testenina ili salata”. Ime spiska može da stoji ispred dve tačke. */
export function parseWheel(text: string): Omit<Wheel, 'id'> | null {
  const m = text.match(/^([^:,]{1,40}):\s*(.+)$/s), up = (s: string) => s[0].toUpperCase() + s.slice(1), of = [...new Map((m ? m[2] : text).replace(/\?\s*$/, '').split(/\s*[,;\n]\s*|\s+(?:ili|or|oder|vagy)\s+/i).map(s => s.trim().slice(0, 40)).filter(Boolean).map(s => [s.toLowerCase(), up(s)])).values()].slice(0, MOST);
  return of.length < 2 ? null : { name: m ? up(m[1].trim()) : of.slice(0, 3).join(', '), of };
}
/** Koji deo stoji na vrhu kad je točak okrenut za toliko stepeni u smeru kazaljke. */
export const topOf = (deg: number, n: number) => Math.floor((((360 - (deg % 360)) % 360) / 360) * n) % n;
/** Do kog ugla da se okrene da izabrani deo stane pod strelicu. `r` od 0 do 1 pomera zaustavljanje unutar dela. */
export function spinTo(from: number, pick: number, n: number, r: number): number { const part = 360 / n, rest = 360 - (pick + 0.15 + r * 0.7) * part, base = Math.ceil(from / 360) * 360; return base + 360 * 5 + rest; }
/** Isečak kruga kao SVG putanja, prvi počinje na vrhu. */
export function slice(i: number, n: number, r: number): string { const at = (k: number) => { const a = (k / n) * 2 * Math.PI - Math.PI / 2; return `${(r + r * Math.cos(a)).toFixed(2)} ${(r + r * Math.sin(a)).toFixed(2)}`; }; return `M${r} ${r}L${at(i)}A${r} ${r} 0 ${n < 3 ? 1 : 0} 1 ${at(i + 1)}Z`; }
