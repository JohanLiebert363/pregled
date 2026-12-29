// Izgled aplikacije i widgeta: tema, boja naglaska i podešavanja widgeta. Čista logika, bez React-a.
import type { Settings } from './store';
import { contrast, isHex, readable } from './color.ts';
import { tr } from './i18n.ts';

export type Mode = 'sunce' | 'svetlost' | 'sistem' | 'tamna' | 'svetla';
export const MODES: [Mode, string, string][] = [
  ['sunce', 'Po dobu dana', 'Svetla od izlaska do zalaska sunca, pa tamna.'], ['svetlost', 'Po osvetljenju', 'Tamna u mračnoj prostoriji, svetla napolju i pod jakim svetlom. Meri senzor telefona dok je aplikacija otvorena.'],
  ['sistem', 'Kao telefon', 'Prati tamni režim telefona.'], ['tamna', 'Tamna', 'Uvek tamna.'], ['svetla', 'Svetla', 'Uvek svetla.']];
/** `fill` je za površine sa tamnim tekstom, `text` za tekst na svetloj temi (kontrast bar 4.5). */
export const ACCENTS = {
  limeta: { name: 'Limeta', fill: '#E4F91C', text: '#5B6600' }, narandza: { name: 'Narandžasta', fill: '#FFA24D', text: '#944600' }, nebo: { name: 'Plava', fill: '#74CBFF', text: '#005C91' },
  roze: { name: 'Roze', fill: '#FF97BE', text: '#A32358' }, menta: { name: 'Zelena', fill: '#63E6A5', text: '#00653C' }, ljubicasta: { name: 'Ljubičasta', fill: '#BCA6FF', text: '#5A3DBE' },
} as const;
/** Gotova boja ili sopstvena, zapisana kao #RRGGBB. */
export type AccentId = keyof typeof ACCENTS | `#${string}`;
export type Accent = { fill: string; text: string; /** Tekst i linije na tamnoj temi. */ onDark: string };
export function accentOf(id: string): Accent {
  if (isHex(id)) return { fill: id.toUpperCase(), text: readable(id, '#EEF0F3', 4.5), onDark: readable(id, '#1B1B1D', 4.5) };
  const a = ACCENTS[id as keyof typeof ACCENTS] ?? ACCENTS.limeta;
  return { fill: a.fill, text: a.text, onDark: a.fill };
}
/** Boje naglaska za jednu temu. Vrlo tamna boja se na tamnoj temi malo posvetli, da se dugme vidi. */
export function accentColors(id: string, dark: boolean) {
  const a = accentOf(id), lime = dark ? readable(a.fill, '#1B1B1D', 2.2) : a.fill;
  return { lime, glow: a.onDark, accent: dark ? a.onDark : a.text, ink: contrast(lime, '#101102') >= contrast(lime, '#FFFFFF') ? '#101102' : '#FFFFFF' };
}
export type Look = { mode: Mode; accent: AccentId; motion: boolean; /** Sjaj uz asistenta: plavo-ljubičast ili u boji naglaska. */ glow: 'plavi' | 'naglasak' };
export const DEFAULT_LOOK: Look = { mode: 'sunce', accent: 'limeta', motion: true, glow: 'plavi' };

const byHour = (t: number) => { const h = new Date(t).getHours(); return h < 7 || h >= 19; };
export const sunDown = (t: number, sun?: { sunrise: number; sunset: number }) => (sun ? t < sun.sunrise || t >= sun.sunset : byHour(t));
/** Razmak između pragova sprečava treperenje teme na granici. */
export const roomDark = (lux: number, was: boolean) => (was ? lux < 60 : lux < 15);
export function isDark(mode: Mode, now: { t: number; sun?: { sunrise: number; sunset: number }; system?: string | null; room: boolean | null }): boolean {
  if (mode === 'tamna' || mode === 'svetla') return mode === 'tamna';
  if (mode === 'sistem') return now.system !== 'light';
  if (mode === 'svetlost' && now.room !== null) return now.room;
  return sunDown(now.t, now.sun);
}
/** Svetla tema dobija dnevnu, a tamna noćnu fotografiju istog vremena. */
export const themedPhoto = <T extends string>(photo: T, dark: boolean): T => (/_zora$/.test(photo) ? photo : photo.replace(/_(dan|noc)$/, dark ? '_noc' : '_dan')) as T;

export const LINKS = { obaveze: 'Obaveze', asistent: 'Asistent', vreme: 'Vreme', vesti: 'Vesti', kupovina: 'Kupovina' } as const;
export type LinkId = keyof typeof LINKS;
export type WidgetSettings = { mode: 'app' | 'tamna' | 'svetla'; photo: boolean; fill: number; accent: 'app' | AccentId; round: number; links: LinkId[] };
export const DEFAULT_WIDGET: WidgetSettings = { mode: 'app', photo: true, fill: 100, accent: 'app', round: 24, links: ['obaveze', 'asistent', 'kupovina'] };

export type WidgetWords = { now: string; today: string; rain: string; rainFrom: string; from: string; range: string; none: string; tap: string };
const widgetWords = (): WidgetWords => ({ now: tr('Sada'), today: tr('Danas'), rain: tr('Padavine'), rainFrom: tr('Padavine od {0}'), from: tr('od {0}'), range: tr('{0}° do {1}°'), none: tr('Nema prognoze'), tap: tr('Dodirni da je učitaš') });
/** Šta widget dobija. Widget sam bira svetlu ili tamnu, jer se crta i kad je aplikacija zatvorena. */
export type WidgetLook = { m: 'sun' | 'sys' | 'dark' | 'light'; photo: boolean; a: string; acc: string; accL: string; r: number; links: [string, string][]; /** Reči za widgete, na izabranom jeziku. */ s?: WidgetWords };
export function widgetLook(s: Pick<Settings, 'look' | 'widget'>): WidgetLook {
  const w = s.widget, mode = w.mode === 'app' ? s.look.mode : w.mode, c = accentOf(w.accent === 'app' ? s.look.accent : w.accent);
  return {
    m: mode === 'tamna' ? 'dark' : mode === 'svetla' ? 'light' : mode === 'sistem' ? 'sys' : 'sun', photo: w.photo,
    a: Math.round((w.photo ? 1 : Math.min(100, Math.max(0, w.fill)) / 100) * 255).toString(16).padStart(2, '0').toUpperCase(), acc: c.onDark, accL: c.text, r: w.round,
    s: widgetWords(), links: w.links.filter(l => l in LINKS).slice(0, 3).map(l => [tr(LINKS[l]), `pregled://${l}`]),
  };
}
export const lookPhoto = (l: WidgetLook | undefined, photo: string) => (l?.m === 'dark' ? themedPhoto(photo, true) : l?.m === 'light' ? themedPhoto(photo, false) : photo);
