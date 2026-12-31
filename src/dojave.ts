// Čuva prijavu greške na telefonu i šalje je pri sledećem otvaranju. Ni čuvanje ni slanje ne smeju da naprave novu grešku.
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { DEMO } from './demo';
import { type Dojava, queue, report, type Uredjaj } from './greske';
import { BASE, KEY } from './server';

const PLACE = 'greske';
/** U razvoju, probi i na sajtu nema prijava. */
const silent = __DEV__ || DEMO || Platform.OS === 'web';
const here = (): Uredjaj => { const c = Platform.constants as { Model?: string; Release?: string } | undefined; return { verzija: Constants.expoConfig?.version ?? '', sistem: `${Platform.OS} ${c?.Release ?? Platform.Version}`, telefon: c?.Model ?? '' }; };
const read = async (): Promise<Dojava[]> => { try { return JSON.parse((await AsyncStorage.getItem(PLACE)) ?? '[]'); } catch { return []; } };

const seen = new WeakSet<object>();
export async function note(e: unknown, vrsta: Dojava['vrsta'], deo?: unknown): Promise<void> {
  if (silent) return;
  try {
    if (e && typeof e === 'object') { if (seen.has(e)) return; seen.add(e); }
    const d = report(e, vrsta, here(), Date.now(), deo); await AsyncStorage.setItem(PLACE, JSON.stringify(queue(await read(), d, Date.now())));
  } catch { /* prijava nije važnija od aplikacije */ }
}
/** Šalje ono što čeka. Kad je korisnik prijave isključio, samo ih briše. */
export async function sendNotes(on: boolean): Promise<void> {
  if (silent) return;
  try {
    const list = queue(await read(), null, Date.now()); if (!on || !list.length) { await AsyncStorage.removeItem(PLACE); return; }
    if (process.env.EXPO_PUBLIC_PROBA) return; // greške sa probe ne idu na pravi server
    const ctl = new AbortController(), id = setTimeout(() => ctl.abort(), 12000);
    try {
      const r = await fetch(`${BASE}/functions/v1/greske`, { method: 'POST', signal: ctl.signal, headers: { apikey: KEY, 'content-type': 'application/json' }, body: JSON.stringify({ greske: list }) });
      if (r.ok || r.status === 400) await AsyncStorage.setItem(PLACE, JSON.stringify((await read()).filter(q => !list.some(s => s.at === q.at)))); // 400: server ih nikad neće primiti
    } finally { clearTimeout(id); }
  } catch { /* nema veze: čekaju sledeće otvaranje */ }
}

type Utils = { getGlobalHandler: () => (e: unknown, fatal?: boolean) => void; setGlobalHandler: (f: (e: unknown, fatal?: boolean) => void) => void };
/** Greška koju niko nije uhvatio gasi aplikaciju. Pre toga se upiše, ali se na upis ne čeka duže od sekunde. */
export function watchCrashes(): void {
  const u = (globalThis as { ErrorUtils?: Utils }).ErrorUtils; if (silent || !u) return;
  const old = u.getGlobalHandler();
  u.setGlobalHandler((e, fatal) => {
    if (!fatal) return old(e, fatal);
    let done = false; const end = () => { if (!done) { done = true; old(e, fatal); } };
    setTimeout(end, 1000); void note(e, 'rusenje').then(end, end);
  });
}
