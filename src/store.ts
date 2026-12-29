import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import { DEFAULT_LOOK, DEFAULT_WIDGET, type Look, type WidgetSettings } from './look';
import type { Shown } from './brief';
import type { Slot } from './theme';
import type { Lang } from './i18n';
import { GOAL } from './zdravlje';
import { type Place, type SourceId, SOURCES } from './data';

export type Settings = {
  lang: Lang; name: string; place: Place; source: SourceId; notify: boolean; cards: Shown; started: boolean; places: Place[]; lead: number; ollama: string; bar: boolean; look: Look; widget: WidgetSettings;
  /** AI predlozi se prave sami, bez dodira. */
  aiAuto: boolean;
  /** Korisnik je povezao korake i san. Android oduzetu dozvolu primeni tek kad se aplikacija ugasi, pa se čita samo dok je ovo uključeno. */
  health: boolean; steps: number;
  times: Record<Slot, string>; on: Record<Slot, boolean>;
};
export const DEFAULTS: Settings = {
  lang: 'sr', name: '', place: { name: 'Beograd', lat: 44.804, lon: 20.465 }, source: 'n1', places: [], notify: false, started: false, lead: 90, ollama: '', bar: true, look: DEFAULT_LOOK, widget: DEFAULT_WIDGET,
  aiAuto: true, health: false, steps: GOAL.start,
  cards: { ai: true, alarm: true, sledece: true, vreme: true, rezime: true, obaveze: true, nedelja: true, datum: true, vesti: true, zdravlje: true },
  times: { jutro: '07:00', dan: '13:00', vece: '20:00' }, on: { jutro: true, dan: true, vece: true },
};

/** Uz nov jezik ide i njegov izvor vesti, osim ako trenutni već nije na tom jeziku ili za sve. */
export function withLang(s: Settings, lang: Lang): Pick<Settings, 'lang' | 'source'> {
  const base = lang.slice(0, 2), now = SOURCES[s.source]?.lang;
  return { lang, source: now === base || now === '*' ? s.source : (Object.keys(SOURCES) as SourceId[]).find(id => SOURCES[id].lang === base) ?? s.source };
}

export async function loadStored<T>(key: string, initial: T): Promise<T> { return read(await AsyncStorage.getItem(key), initial); }
function read<T>(s: string | null, initial: T): T {
  if (!s) return initial;
  const v = JSON.parse(s);
  if (!v || typeof v !== 'object' || Array.isArray(v) || !initial || typeof initial !== 'object') return v;
  // Ono što je dodato u novoj verziji nije u starim podešavanjima, ni unutar njihovih delova.
  const part = (x: unknown): x is object => !!x && typeof x === 'object' && !Array.isArray(x), out = { ...initial, ...v };
  for (const [k, d] of Object.entries(initial)) if (part(d) && part(v[k])) (out as Record<string, unknown>)[k] = { ...d, ...v[k] };
  return out;
}

const early = new Map<string, string | null>();
/** Čita odjednom sve što treba prvom ekranu, pa on krene popunjen umesto da se puni deo po deo. */
export const preload = (keys: string[]): Promise<void> => AsyncStorage.multiGet(keys).then(rows => { for (const [k, v] of rows) early.set(k, v); }).catch(() => {});

/** useState koji se čuva na telefonu. `ready` je tačno kada je sačuvana vrednost učitana. */
export function useStored<T>(key: string, initial: T) {
  const [start] = useState(() => { if (early.has(key)) try { return { v: read(early.get(key)!, initial) }; } catch { return { v: initial }; } return null; });
  const [value, set] = useState<T>(start ? start.v : initial), [ready, setReady] = useState(!!start);
  const saved = useRef(value); // već na telefonu, pa se ne upisuje ponovo
  useEffect(() => {
    if (start) { early.delete(key); return; } // sledeći put se čita sa telefona, jer se u međuvremenu menja
    loadStored(key, initial).then(v => { saved.current = v; set(v); }).catch(() => {}).finally(() => setReady(true));
  }, [key]);
  useEffect(() => { if (!ready || saved.current === value) return; saved.current = value; AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {}); }, [value, ready]);
  return [value, set, ready] as const;
}
