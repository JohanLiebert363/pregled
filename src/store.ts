import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { DEFAULT_LOOK, DEFAULT_WIDGET, type Look, type WidgetSettings } from './look';
import { type Disk, openStored, parseStored } from './citanje';
import type { Shown } from './brief';
import type { Slot } from './theme';
import type { VoiceChoice } from './glas';
import type { Lang } from './i18n';
import type { Groups, Limit } from './troskovi';
import { GOAL } from './zdravlje';
import { type Place, type SourceId, SOURCES } from './data';

export type Settings = {
  lang: Lang; name: string; place: Place; /** Glavno mesto se menja samo kad korisnik ode u drugi grad. */ prati: boolean; source: SourceId; notify: boolean; cards: Shown; started: boolean; places: Place[]; lead: number; ollama: string; bar: boolean; look: Look; widget: WidgetSettings;
  /** AI predlozi se prave sami, bez dodira. */
  aiAuto: boolean;
  /** Korisnik je povezao korake i san. Android oduzetu dozvolu primeni tek kad se aplikacija ugasi, pa se čita samo dok je ovo uključeno. */
  health: boolean; steps: number;
  /** Dogovori iz poruka i mejlova se upisuju u raspored. */
  poruke: boolean;
  /** Plaćanja iz poruka banke se upisuju u troškove, uz Pro. */
  banka: boolean;
  /** Mesečni limit za troškove. Nula znači da ga nema. */
  limit: Limit;
  /** Mesečni limit po grupama troškova, uz Pro. */
  grupe: Groups;
  /** Jutarnji pregled se čita naglas pri prvom otvaranju ujutru. */
  jutroGlas: boolean;
  times: Record<Slot, string>; on: Record<Slot, boolean>;
  /** O čemu još stižu obaveštenja. */
  tell: { racuni: boolean; datumi: boolean; niz: boolean; poslednji?: boolean; auto?: boolean; garancije?: boolean; ostava?: boolean; ocene?: boolean; pismo?: boolean; navike?: boolean; rutine?: boolean; putovanja?: boolean; pokloni?: boolean; dokumenta?: boolean; ljubimci?: boolean; biljke?: boolean; krug?: boolean; pozajmljeno?: boolean; rok?: boolean };
  /** Redosled kartica na pregledu, kad ga korisnik promeni. */
  red?: string[];
  /** Do koje verzije je pročitano „Šta je novo”: 2.70 je 70. */
  novo?: number;
  /** Do kog dana, zajedno sa njim, ćute podsetnici aplikacije. Obaveze sa vremenom i opasno vreme i dalje stižu. */
  predah?: string;
  /** Na koliko minuta se odlaže dugmetom na podsetniku. Bez ovoga deset. */
  odlozi?: number;
  /** Kad večernji podsetnik pita kakav je bio dan, „21:00”. Bez ovoga ne pita. */
  dnevnikAt?: string;
  /** Vesti sa ovim rečima u naslovu se ne prikazuju. */
  bez: string[];
  /** Šta nov korisnik još nije pitan. Kod onih koji su aplikaciju podesili ranije sve je netačno. */
  pitaj: { mesto: boolean; obavestenja: boolean };
  /** Prijava grešaka u aplikaciji, bez podataka o korisniku. */
  greske: boolean;
  /** Glas kojim asistent čita. */
  glas: VoiceChoice;
};
export const DEFAULTS: Settings = {
  lang: 'sr', name: '', place: { name: 'Beograd', lat: 44.804, lon: 20.465 }, prati: true, source: 'n1', places: [], notify: false, started: false, lead: 90, ollama: '', bar: true, look: DEFAULT_LOOK, widget: DEFAULT_WIDGET,
  aiAuto: true, health: false, steps: GOAL.start, poruke: false, banka: false, limit: { amount: 0, cur: 'RSD' }, grupe: {}, jutroGlas: false,
  cards: { ai: true, alarm: true, sledece: true, vreme: true, rezime: true, obaveze: true, nedelja: true, datum: true, navike: true, racuni: true, troskovi: true, dnevnik: true, voda: true, danas: true, lekovi: true, brojaci: true, moji: true, ceka: true, niz: true, slozi: true, izvestaj: true, vesti: true, zdravlje: true, upozorenje: true, put: true, saobracaj: true, parking: true, ljudi: true, ekran: false, baterije: false, muzika: true, video: true, ideja: true, kuca: false },
  times: { jutro: '07:00', dan: '13:00', vece: '20:00' }, on: { jutro: true, dan: true, vece: true }, tell: { racuni: true, datumi: true, niz: true }, bez: [], pitaj: { mesto: false, obavestenja: false }, greske: true, glas: { id: '', rate: 1 },
};

/** Uz nov jezik ide i njegov izvor vesti, osim ako trenutni već nije na tom jeziku ili za sve. */
export function withLang(s: Settings, lang: Lang): Pick<Settings, 'lang' | 'source'> {
  const base = lang.slice(0, 2), now = SOURCES[s.source]?.lang;
  return { lang, source: now === base || now === '*' ? s.source : (Object.keys(SOURCES) as SourceId[]).find(id => SOURCES[id].lang === base) ?? s.source };
}

export async function loadStored<T>(key: string, initial: T): Promise<T> { return parseStored(await AsyncStorage.getItem(key), initial); }
/** `early` je pročitano unapred. `moved` su vrednosti koje je obrada poruka u međuvremenu promenila, pa ono pročitano unapred više ne važi. */
const early = new Map<string, { v: string | null; at: number }>(), moved = new Set<string>();
/** Čita odjednom sve što treba prvom ekranu, pa on krene popunjen umesto da se puni deo po deo. */
export const preload = (keys: string[]): Promise<void> => AsyncStorage.multiGet(keys).then(rows => { for (const [k, v] of rows) if (!moved.has(k)) early.set(k, { v, at: Date.now() }); }).catch(() => {});

/** Jedna vrednost u memoriji za sve koji je koriste: aplikaciju i prozor sa widgeta, koji umeju da rade u isto vreme. */
type Cell = { now: { v: unknown; ready: boolean }; /** Čitanje nije uspelo, pa se ništa ne upisuje preko onoga što je na telefonu. */ closed?: boolean; seen: Set<() => void>; asked: boolean };
const cells = new Map<string, Cell>();
function cellOf(key: string, initial: unknown): Cell {
  const have = cells.get(key); if (have) return have;
  const first = early.get(key); early.delete(key); // sledeći put se čita sa telefona, jer se u međuvremenu menja
  let now: Cell['now'] = { v: initial, ready: false };
  if (first && Date.now() - first.at < 30e3) try { now = { v: parseStored(first.v, initial), ready: true }; } catch { /* oštećeno: sređuje ga `openStored` */ }
  const c: Cell = { now, seen: new Set(), asked: now.ready };
  cells.set(key, c); return c;
}
const disk: Disk = { get: k => AsyncStorage.getItem(k), set: (k, v) => AsyncStorage.setItem(k, v) };
/** Spisak koji kreće ispočetka nije obrisan spisak: usklađivanje zato ponovo uzima sve sa servera, umesto da i tamo obriše. */
const restart = () => change<{ since: string; base: object } | null>('sinhro', null, s => s && { ...s, since: '', base: {} });
async function open(c: Cell, key: string, initial: unknown): Promise<void> {
  const got = await openStored(disk, key, initial);
  if (got.broken && key !== 'sinhro') await restart().catch(() => { got.safe = false; });
  c.closed = !got.safe; tell(c, { v: got.v, ready: true });
}
/** Neuspeo upis ne sme da prođe tiho. Poruku postavlja glavni ekran. */
export const trouble = { tell: () => {} };
let told = 0;
const lost = () => { if (Date.now() - told > 60e3) { told = Date.now(); trouble.tell(); } };
const tell = (c: Cell, now: Cell['now']) => { c.now = now; c.seen.forEach(f => f()); };

/** useState koji se čuva na telefonu. `ready` je tačno kada je sačuvana vrednost učitana. */
export function useStored<T>(key: string, initial: T) {
  const cell = useMemo(() => cellOf(key, initial), [key]);
  const watch = useCallback((f: () => void) => {
    cell.seen.add(f); if (!cells.has(key)) cells.set(key, cell);
    if (!cell.asked) { cell.asked = true; void open(cell, key, initial); }
    return () => { cell.seen.delete(f); if (!cell.seen.size && cells.get(key) === cell) cells.delete(key); }; // niko je ne gleda, a pozadina sme da je promeni na telefonu
  }, [cell, key]);
  const now = useSyncExternalStore(watch, () => cell.now, () => cell.now);
  const set = useCallback((next: T | ((old: T) => T)) => {
    const c = cells.get(key) ?? cell, old = c.now.v as T, v = typeof next === 'function' ? (next as (old: T) => T)(old) : next;
    if (v === old) return;
    tell(c, { ...c.now, v }); if (c.closed) lost(); else if (c.now.ready) AsyncStorage.setItem(key, JSON.stringify(v)).catch(lost);
  }, [cell, key]);
  return [now.v as T, set, now.ready] as const;
}

/** Menja sačuvanu vrednost van ekrana, na primer iz obrade poruka. Ako je neki ekran koristi, vidi je odmah. */
export async function change<T>(key: string, initial: T, f: (old: T) => T): Promise<T> {
  const c = cells.get(key);
  if (c) {
    if (!c.now.ready) await new Promise<void>(done => { const look = () => { if (c.now.ready) { c.seen.delete(look); done(); } }; c.seen.add(look); look(); });
    if (c.closed) throw new Error(`Nije pročitano: ${key}`);
    const v = f(c.now.v as T); if (v !== c.now.v) { tell(c, { ...c.now, v }); await AsyncStorage.setItem(key, JSON.stringify(v)); }
    return v;
  }
  moved.add(key); early.delete(key); // poruka probudi aplikaciju, a ekran napravljen odmah posle mora da vidi i ovu izmenu
  const old = await loadStored(key, initial); if (cells.has(key)) return change(key, initial, f); // ekran je otvoren dok se čitalo
  const v = f(old); if (v !== old) await AsyncStorage.setItem(key, JSON.stringify(v));
  return v;
}
