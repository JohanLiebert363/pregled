import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import type { Shown } from './brief';
import type { Slot } from './theme';
import type { Place, SourceId } from './data';

export type Settings = {
  name: string; place: Place; source: SourceId; notify: boolean; cards: Shown; started: boolean; places: Place[]; lead: number; ollama: string; bar: boolean;
  times: Record<Slot, string>; on: Record<Slot, boolean>;
};
export const DEFAULTS: Settings = {
  name: '', place: { name: 'Beograd', lat: 44.804, lon: 20.465 }, source: 'n1', places: [], notify: false, started: false, lead: 90, ollama: '', bar: true,
  cards: { ai: true, alarm: true, sledece: true, vreme: true, rezime: true, obaveze: true, nedelja: true, datum: true, vesti: true },
  times: { jutro: '07:00', dan: '13:00', vece: '20:00' }, on: { jutro: true, dan: true, vece: true },
};

export async function loadStored<T>(key: string, initial: T): Promise<T> {
  const s = await AsyncStorage.getItem(key); if (!s) return initial;
  const v = JSON.parse(s);
  if (!v || typeof v !== 'object' || Array.isArray(v) || !initial || typeof initial !== 'object') return v;
  // Kartice dodate u novoj verziji nisu u starim podešavanjima.
  return { ...initial, ...v, ...('cards' in initial && v.cards ? { cards: { ...(initial.cards as object), ...v.cards } } : {}) };
}

/** useState koji se čuva na telefonu. `ready` je tačno kada je sačuvana vrednost učitana. */
export function useStored<T>(key: string, initial: T) {
  const [value, set] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);
  useEffect(() => {
    loadStored(key, initial).then(set).catch(() => {}).finally(() => { loaded.current = true; setReady(true); });
  }, [key]);
  useEffect(() => { if (loaded.current && ready) AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {}); }, [value, ready]);
  return [value, set, ready] as const;
}
