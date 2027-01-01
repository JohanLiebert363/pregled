// Pretvarač mera i kuhinjskih količina. Čista logika, radi bez interneta.
import { plain } from './assistant.ts';

export type Group = 'duzina' | 'tezina' | 'zapremina' | 'kuhinja' | 'temperatura' | 'povrsina' | 'brzina';
/** Oznaka, naziv i koliko iznosi u osnovnoj meri grupe. */
export type Unit = { id: string; name: string; by: number };
export const GROUPS: Record<Group, { name: string; units: Unit[] }> = {
  duzina: { name: 'Dužina', units: [{ id: 'mm', name: 'milimetar', by: 0.001 }, { id: 'cm', name: 'centimetar', by: 0.01 }, { id: 'm', name: 'metar', by: 1 }, { id: 'km', name: 'kilometar', by: 1000 }, { id: 'in', name: 'inč', by: 0.0254 }, { id: 'ft', name: 'stopa', by: 0.3048 }, { id: 'yd', name: 'jard', by: 0.9144 }, { id: 'mi', name: 'milja', by: 1609.344 }] },
  tezina: { name: 'Težina', units: [{ id: 'g', name: 'gram', by: 0.001 }, { id: 'kg', name: 'kilogram', by: 1 }, { id: 't', name: 'tona', by: 1000 }, { id: 'oz', name: 'unca', by: 0.028349523125 }, { id: 'lb', name: 'funta', by: 0.45359237 }] },
  zapremina: { name: 'Zapremina', units: [{ id: 'ml', name: 'mililitar', by: 0.001 }, { id: 'dl', name: 'decilitar', by: 0.1 }, { id: 'l', name: 'litar', by: 1 }, { id: 'pt', name: 'američka pinta', by: 0.473176473 }, { id: 'gal', name: 'američki galon', by: 3.785411784 }] },
  kuhinja: { name: 'Kuhinja', units: [{ id: 'ml', name: 'mililitar', by: 1 }, { id: 'kašičica', name: '5 ml', by: 5 }, { id: 'kašika', name: '15 ml', by: 15 }, { id: 'šolja', name: '250 ml', by: 250 }, { id: 'g brašna', name: 'oko 0,53 g u mililitru', by: 1 / 0.53 }, { id: 'g šećera', name: 'oko 0,85 g u mililitru', by: 1 / 0.85 }, { id: 'g ulja', name: 'oko 0,92 g u mililitru', by: 1 / 0.92 }] },
  temperatura: { name: 'Temperatura', units: [{ id: '°C', name: 'Celzijus', by: 1 }, { id: '°F', name: 'Farenhajt', by: 1 }, { id: 'K', name: 'Kelvin', by: 1 }] },
  povrsina: { name: 'Površina', units: [{ id: 'm²', name: 'kvadratni metar', by: 1 }, { id: 'ar', name: '100 m²', by: 100 }, { id: 'ha', name: 'hektar', by: 1e4 }, { id: 'km²', name: 'kvadratni kilometar', by: 1e6 }, { id: 'ft²', name: 'kvadratna stopa', by: 0.09290304 }] },
  brzina: { name: 'Brzina', units: [{ id: 'km/h', name: 'kilometar na sat', by: 1 }, { id: 'm/s', name: 'metar u sekundi', by: 3.6 }, { id: 'mph', name: 'milja na sat', by: 1.609344 }, { id: 'čv', name: 'čvor', by: 1.852 }] },
};
export function convert(g: Group, n: number, from: string, to: string): number {
  if (g === 'temperatura') { const c = from === '°F' ? ((n - 32) * 5) / 9 : from === 'K' ? n - 273.15 : n; return to === '°F' ? (c * 9) / 5 + 32 : to === 'K' ? c + 273.15 : c; }
  const by = (id: string) => GROUPS[g].units.find(u => u.id === id)!.by; return (n * by(from)) / by(to);
}
/** Dve decimale, a veliki brojevi su celi. Zarez je decimalni. */
export function pretty(n: number): string { if (!Number.isFinite(n)) return ''; const a = Math.abs(n), d = a === 0 || a >= 1000 ? 0 : a >= 1 ? 2 : Math.min(6, 3 - Math.floor(Math.log10(a))), [w, f] = n.toFixed(d).split('.'), rest = f?.replace(/0+$/, ''); return `${w.replace(/\B(?=(\d{3})+$)/g, '.')}${rest ? `,${rest}` : ''}`; }
const WORDS: [RegExp, Group, string][] = [[/^(?:milj\w*|miles?|meilen?|merfold|mi)$/, 'duzina', 'mi'], [/^(?:km|kilomet\w*)$/, 'duzina', 'km'], [/^(?:m|meta?r\w*|meters?)$/, 'duzina', 'm'], [/^(?:cm|santim\w*|centimet\w*)$/, 'duzina', 'cm'], [/^(?:mm|milimet\w*)$/, 'duzina', 'mm'], [/^(?:inc\w*|inch\w*|in|col\w*|zoll)$/, 'duzina', 'in'], [/^(?:ft|stop\w*|feet|foot)$/, 'duzina', 'ft'], [/^(?:kg|kil[aoe]|kilogram\w*)$/, 'tezina', 'kg'], [/^(?:g|gr|gram\w*)$/, 'tezina', 'g'], [/^(?:lbs?|funt\w*|pounds?|pfund)$/, 'tezina', 'lb'], [/^(?:oz|unc\w*|ounces?)$/, 'tezina', 'oz'], [/^(?:l|lit\w*)$/, 'zapremina', 'l'], [/^(?:ml|mililit\w*)$/, 'zapremina', 'ml'], [/^(?:dl|decilit\w*)$/, 'zapremina', 'dl'], [/^(?:gal|galon\w*|gallons?)$/, 'zapremina', 'gal'], [/^(?:c|°c|celz\w*|celsius)$/, 'temperatura', '°C'], [/^(?:f|°f|farenh\w*|fahrenheit)$/, 'temperatura', '°F'], [/^(?:mph)$/, 'brzina', 'mph'], [/^(?:km\/h|kmh)$/, 'brzina', 'km/h']];
/** „5 milja u km”, „100 f u c”, ili samo „5 milja”. */
export function parseMeasure(text: string): { g: Group; n: number; from: string; to?: string } | null {
  const m = plain(text).trim().match(/^(-?\d+(?:[.,]\d+)?)\s*([a-z°/]+)(?:\s+(?:u|in|to|je)\s+([a-z°/]+))?\??$/); if (!m) return null;
  const a = WORDS.find(([re]) => re.test(m[2])), b = m[3] ? WORDS.find(([re]) => re.test(m[3])) : undefined; if (!a || (m[3] && (!b || b[1] !== a[1]))) return null;
  return { g: a[1], n: +m[1].replace(',', '.'), from: a[2], ...(b && { to: b[2] }) };
}
