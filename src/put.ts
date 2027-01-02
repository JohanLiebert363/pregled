// Kad da se krene: procena puta po vazdušnoj liniji. Bez gužve i reda vožnje, pa korisnik može da je popravi.
export type Mode = 'peske' | 'kola' | 'prevoz';
export type Point = { lat: number; lon: number };
/** Poslednji izabran način, da se ne bira svaki put. */
export const MODE = 'nacin';
export const MODES: [Mode, string][] = [['kola', 'Kolima'], ['prevoz', 'Prevozom'], ['peske', 'Peške']];
/** km/h i minuti koji idu na parkiranje ili čekanje. */
const PACE: Record<Mode, [number, number]> = { kola: [35, 5], prevoz: [18, 8], peske: [4.8, 0] };
export const MAX_TRIP = 600;

export function distance(a: Point, b: Point): number {
  const r = Math.PI / 180, x = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lon - a.lon) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(x)));
}
/** Put je u proseku trećinu duži od prave linije. Zaokruženo naviše na pet minuta. */
export function tripMinutes(from: Point, to: Point, mode: Mode): number {
  const [speed, extra] = PACE[mode];
  return Math.min(MAX_TRIP, Math.max(5, Math.ceil(((distance(from, to) * 1.3 * 60) / speed + extra) / 5) * 5));
}
export const mapsUrl = (place: string, mode: Mode) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place)}&travelmode=${{ kola: 'driving', prevoz: 'transit', peske: 'walking' }[mode]}`;
