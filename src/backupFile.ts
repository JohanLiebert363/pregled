// Čuvanje i otvaranje kopije kroz sistemski izbor fajla, pa aplikaciji ne treba dozvola za fajlove.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { reloadAppAsync, requireOptionalNativeModule } from 'expo';
import { type Backup, makeBackup, readBackup, restoreBackup, type Store } from './backup';
import { dayKey } from './brief';
import { storage } from './etcode/state/storage';

const files = requireOptionalNativeModule<{ choose(title: string | null): Promise<string | null>; write(uri: string, text: string): Promise<void>; read(uri: string): Promise<string> }>('Kopija');
export const backupSupported = !!files;
const app: Store = { read: async keys => { const got = new Map(await AsyncStorage.multiGet(keys)); return keys.map(k => got.get(k) ?? null); }, write: rows => AsyncStorage.multiSet(rows) };

export async function saveBackup(): Promise<boolean> {
  const text = await makeBackup(app, storage, Date.now());
  const uri = await files!.choose(`pregled-${dayKey(new Date())}.json`);
  if (!uri) return false;
  await files!.write(uri, text);
  if (await files!.read(uri) !== text) throw new Error('Kopija nije cela');
  return true;
}
/** Izvoz u fajl koji korisnik izabere. false: odustao. */
export async function saveText(name: string, text: string): Promise<boolean> { const uri = await files!.choose(name); if (!uri) return false; await files!.write(uri, text); return true; }
/** undefined: odustao. null: fajl nije kopija Pregleda. */
export async function openBackup(): Promise<Backup | null | undefined> {
  const uri = await files!.choose(null);
  return uri ? readBackup(await files!.read(uri)) : undefined;
}
export async function applyBackup(b: Backup) { await restoreBackup(b, app, storage); await reloadAppAsync('Vraćena kopija'); }
/** Tekst fajla koji je korisnik izabrao, na primer izvoz iz druge aplikacije. undefined: odustao. */
export async function openText(): Promise<string | undefined> { const uri = await files!.choose(null); return uri ? files!.read(uri) : undefined; }
