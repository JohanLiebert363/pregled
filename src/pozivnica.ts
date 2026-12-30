// Veza pozivnica sa telefonom i serverom. Šta se računa odlučuje server (migracija `pozivi`).
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, Share } from 'react-native';
import { getAccount, rest } from './account';
import { DEMO } from './demo';
import { tr } from './i18n';
import { codeOf, inviteLink, type Invites, readInvites } from './pozivi';
import { invite } from './telefon';

/** null: server još nema pozivnice. */
export async function loadInvites(): Promise<Invites | null> {
  if (DEMO) return readInvites((globalThis as { pozivi?: unknown }).pozivi);
  return readInvites(await rest('rpc/poziv_moj', 'POST', { p_uredjaj: invite?.device() ?? null }));
}
export const shareInvite = (i: Invites) => Share.share({ message: tr`Koristim Pregled za plan dana. Preuzmi ga ovde: ${inviteLink(i.code)}` });

const REF = 'poziv-kod', NONE = '-';
/** Google preporučuje da se ovo pita samo jednom, pa se odgovor pamti. */
async function cameWith(): Promise<string | null> {
  let code = await AsyncStorage.getItem(REF);
  if (code === null && invite) { code = codeOf(await invite.referrer()) ?? NONE; await AsyncStorage.setItem(REF, code); }
  return code === NONE ? null : code;
}
let busy = false;
async function report(): Promise<void> {
  const { uid } = getAccount(), key = `poziv.${uid}`;
  if (busy || !uid || !invite) return;
  busy = true;
  try {
    const code = await cameWith();
    if (!code || (await AsyncStorage.getItem(key))) return;
    const said = await rest<string>('rpc/poziv_javi', 'POST', { p_kod: code, p_uredjaj: invite.device() });
    if (said === 'priznat' || said === 'ne-vazi') await AsyncStorage.setItem(key, said); // više nema šta da se javlja
  } finally { busy = false; }
}
/** Ko je došao preko pozivnice javi se serveru kad se prijavi, i opet sutradan. Ostali ne šalju ništa. */
export function watchInvite(): () => void {
  if (!invite) return () => {};
  const go = () => { report().catch(e => console.warn('Pozivnica', e instanceof Error ? e.message : e)); };
  const first = setTimeout(go, 5000), sub = AppState.addEventListener('change', s => { if (s === 'active') go(); });
  return () => { clearTimeout(first); sub.remove(); };
}
