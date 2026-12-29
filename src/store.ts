import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import { DEFAULT_LOOK, DEFAULT_WIDGET, type Look, type WidgetSettings } from './look';
import type { Shown } from './brief';
import type { Slot } from './theme';
import type { Lang } from './i18n';
import { type Place, type SourceId, SOURCES } from './data';

export type Settings = {
  lang: Lang; name: string; place: Place; source: SourceId; notify: boolean; cards: Shown; started: boolean; places: Place[]; lead: number; ollama: string; bar: boolean; look: Look; widget: WidgetSettings;
  /** AI predlozi se prave sami, bez dodira. */
  aiAuto: boolean;
  times: Record<Slot, string>; on: Record<Slot, boolean>;
};
export const DEFAULTS: Settings = {
  lang: 'sr', name: '', place: { name: 'Beograd', lat: 44.804, lon: 20.465 }, source: 'n1', places: [], notify: false, started: false, lead: 90, ollama: '', bar: true, look: DEFAULT_LOOK, widget: DEFAULT_WIDGET,
  aiAuto: true,
  cards: { ai: true, alarm: true, sledece: true, vreme: true, rezime: true, obaveze: true, nedelja: true, datum: true, vesti: true },
  times: { jutro: '07:00', dan: '13:00', vece: '20:00' }, on: { jutro: true, dan: true, vece: true },
};

/** Uz nov jezik ide i njegov izvor vesti, osim ako trenutni već nije na tom jeziku ili za sve. */
export function withLang(s: Settings, lang: Lang): Pick<Settings, 'lang' | 'source'> {
  const base = lang.slice(0, 2), now = SOURCES[s.source]?.lang;
  return { lang, source: now === base || now === '*' ? s.source : (Object.keys(SOURCES) as SourceId[]).find(id => SOURCES[id].lang === base) ?? s.source };
}

export async function loadStored<T>(key: string, initial: T): Promise<T> {
  const s = await AsyncStorage.getItem(key); if (!s) return initial;
  const v = JSON.parse(s);
  if (!v || typeof v !== 'object' || Array.isArray(v) || !initial || typeof initial !== 'object') return v;
  // Ono što je dodato u novoj verziji nije u starim podešavanjima, ni unutar njihovih delova.
  const part = (x: unknown): x is object => !!x && typeof x === 'object' && !Array.isArray(x), out = { ...initial, ...v };
  for (const [k, d] of Object.entries(initial)) if (part(d) && part(v[k])) (out as Record<string, unknown>)[k] = { ...d, ...v[k] };
  return out;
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
