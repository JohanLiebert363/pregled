import { useSyncExternalStore } from 'react';
import { StyleSheet, type TextStyle, type ViewStyle } from 'react-native';
import { accentColors, ACCENTS, type AccentId } from './look';

const DARK = { ground: '#0C0C0D', raised: '#1B1B1D', high: '#2A2A2D', line: '#2A2A2D', text: '#FFFFFF', soft: '#A6A6AB', red: '#FF8A7A', /** Tekst koji upozorava, hvali ili kaže koliko se duguje. */ warn: '#FFC22E', good: '#5FCFA2', owe: '#FF9B62', nav: 'rgba(42,42,45,0.96)' };
const LIGHT: typeof DARK = { ground: '#EEF0F3', raised: '#FFFFFF', high: '#E3E6EA', line: '#D3D7DD', text: '#121214', soft: '#595C63', red: '#B3261E', warn: '#875800', good: '#0F6B4A', owe: '#A3430C', nav: 'rgba(255,255,255,0.97)' };

/** Važeće boje. Menjaju se u `applyTheme`, zato se čitaju pri crtanju, a stilovi prave kroz `sheet`. */
export const C = {
  ...DARK,
  lime: ACCENTS.limeta.fill as string, // površina u boji naglaska
  glow: ACCENTS.limeta.fill as string, // naglasak preko fotografije, čitljiv u obe teme
  accent: ACCENTS.limeta.fill as string, // tekst i linije u boji naglaska
  ink: '#101102' as string, // tekst i ikone na naglasku
  photo: '#FFFFFF', // tekst preko fotografije, isti u obe teme
  dark: true,
};
export const F = {
  head: 'Urbanist_700Bold',
  body: 'Urbanist_500Medium',
  strong: 'Urbanist_700Bold',
  brand: 'FunnelSans_600SemiBold', // samo natpis „Pregled” na vrhu
};
export type Slot = 'jutro' | 'dan' | 'vece';

let version = 0, now = 'tamna limeta';
const listeners = new Set<() => void>();
export function applyTheme(dark: boolean, accent: AccentId) {
  const next = `${dark ? 'tamna' : 'svetla'} ${accent}`;
  if (next === now) return;
  now = next; version++;
  Object.assign(C, dark ? DARK : LIGHT, accentColors(accent, dark), { dark });
  listeners.forEach(f => f());
}
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
/** Komponenta se ponovo crta kad se tema promeni. */
export const useTheme = () => useSyncExternalStore(subscribe, () => version);

/** StyleSheet.create koji se pravi iznova posle promene teme. */
export function sheet<const T extends Record<string, ViewStyle | TextStyle>>(make: () => T): T {
  let made = -1, styles: T;
  return new Proxy({} as T, { get(_, key) { if (made !== version) { styles = StyleSheet.create(make()) as unknown as T; made = version; } return styles[key as keyof T]; } });
}
