// Čuvanje i otvaranje kopije kroz sistemski izbor fajla, pa aplikaciji ne treba dozvola za fajlove.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { reloadAppAsync, requireOptionalNativeModule } from 'expo';
import { type Backup, makeBackup, readBackup, restoreBackup, type Store } from './backup';
import { dayKey } from './brief';
import { storage } from './etcode/state/storage';

const files = requireOptionalNativeModule<{ write(uri: string, text: string): Promise<void>; read(uri: string): Promise<string> }>('Kopija');
export const backupSupported = !!files;
const app: Store = { get: k => AsyncStorage.getItem(k), set: (k, v) => AsyncStorage.setItem(k, v) };

/** Adresa izabranog fajla ili null ako je korisnik odustao. */
async function choose(action: string, type: string, extra?: Record<string, unknown>): Promise<string | null> {
  const I = require('expo-intent-launcher') as typeof import('expo-intent-launcher');
  const r = await I.startActivityAsync(`android.intent.action.${action}`, { type, category: 'android.intent.category.OPENABLE', extra });
  return r.resultCode === I.ResultCode.Success && r.data ? r.data : null;
}
export async function saveBackup(): Promise<boolean> {
  const text = await makeBackup(app, storage, Date.now());
  const uri = await choose('CREATE_DOCUMENT', 'application/json', { 'android.intent.extra.TITLE': `pregled-${dayKey(new Date())}.json` });
  if (!uri) return false;
  await files!.write(uri, text);
  if (await files!.read(uri) !== text) throw new Error('Kopija nije cela');
  return true;
}
/** undefined: odustao. null: fajl nije kopija Pregleda. */
export async function openBackup(): Promise<Backup | null | undefined> {
  const uri = await choose('OPEN_DOCUMENT', '*/*'); // neke aplikacije za fajlove ne prepoznaju .json
  return uri ? readBackup(await files!.read(uri)) : undefined;
}
export async function applyBackup(b: Backup) { await restoreBackup(b, app, storage); await reloadAppAsync('Vraćena kopija'); }
