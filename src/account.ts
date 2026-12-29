// Nalog u Supabase-u: prijava mejlom i lozinkom, drugi korak kodom iz aplikacije za kodove, pretplata i zajednički AI.
// Na serveru su samo mejl, pretplata i broj AI pitanja po danu. Obaveze, datumi i razgovori ostaju na telefonu.
import { AuthClient, type AuthError, type Session } from '@supabase/auth-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { useSyncExternalStore } from 'react';
import { AppState, Platform } from 'react-native';
import { setCloud } from './etcode/core/providers/cloud';
import { AppError } from './etcode/core/types';
import { secrets } from './etcode/state/secrets';
import { setSignedIn } from './etcode/state/store';
import { joinParts, splitParts } from './parts';
import { tr } from './i18n';

const BASE = 'https://pmiavaszqutzktwzsaez.supabase.co', KEY = 'sb_publishable_VL50HWO93bbOdKnB0Fy00Q_bedcFCGk'; // javni ključ: podatke čuvaju pravila u bazi
export const BACK = 'pregled://prijava';

// Hermes nema crypto, a bez njega bi prijava koristila slab slučajan broj.
const g = globalThis as { crypto?: unknown };
if (Platform.OS !== 'web' && !(g.crypto as Crypto | undefined)?.subtle) g.crypto = {
  getRandomValues: Crypto.getRandomValues, randomUUID: Crypto.randomUUID,
  subtle: { digest: (_: unknown, data: BufferSource) => Crypto.digest(Crypto.CryptoDigestAlgorithm.SHA256, data) },
};

const auth = new AuthClient({
  url: `${BASE}/auth/v1`, headers: { apikey: KEY }, storageKey: 'nalog', autoRefreshToken: true, persistSession: true, detectSessionInUrl: false, flowType: 'pkce',
  // Sesija je duža od 2 KB, koliko sigurno staje u jedan zapis, pa se deli.
  storage: {
    async getItem(k) { return joinParts(await secrets.get(safe(k)), i => secrets.get(`${safe(k)}.${i}`)); },
    async setItem(k, v) { const { head, parts } = splitParts(v); for (const [i, p] of parts.entries()) await secrets.set(`${safe(k)}.${i}`, p); await secrets.set(safe(k), head); },
    async removeItem(k) { await secrets.remove(safe(k)); for (let i = 0; i < 6; i++) await secrets.remove(`${safe(k)}.${i}`); },
  },
});
function safe(k: string) { return k.replace(/[^\w.-]/g, '_'); }

/** odjavljen, kod: čeka drugi korak, lozinka: došao sa linka za novu lozinku, prijavljen. */
export type Stage = 'odjavljen' | 'kod' | 'lozinka' | 'prijavljen';
export type Account = { ready: boolean; stage: Stage; email: string; /** Uključena provera u dva koraka. */ factor: string | null; plus: boolean };
let now: Account = { ready: false, stage: 'odjavljen', email: '', factor: null, plus: false }, reset = false;
const listeners = new Set<() => void>();
const set = (p: Partial<Account>) => { now = { ...now, ...p }; listeners.forEach(f => f()); };
export const getAccount = () => now;
export const useAccount = () => useSyncExternalStore(f => { listeners.add(f); return () => { listeners.delete(f); }; }, getAccount, getAccount);

const MESSAGES: Record<string, () => string> = {
  invalid_credentials: () => tr('Mejl ili lozinka nisu tačni.'), email_address_invalid: () => tr('Proveri mejl adresu.'), validation_failed: () => tr('Proveri mejl adresu.'),
  user_already_exists: () => tr('Nalog sa tim mejlom već postoji. Prijavi se.'), email_exists: () => tr('Nalog sa tim mejlom već postoji. Prijavi se.'),
  weak_password: () => tr('Lozinka je preslaba. Uzmi dužu, sa slovima i brojevima.'), same_password: () => tr('Nova lozinka mora da bude drugačija od stare.'),
  mfa_verification_failed: () => tr('Kod nije tačan. Sačekaj novi, pa pokušaj ponovo.'), mfa_challenge_expired: () => tr('Kod nije tačan. Sačekaj novi, pa pokušaj ponovo.'),
  over_email_send_rate_limit: () => tr('Poslato je previše mejlova. Pokušaj ponovo za sat vremena.'), over_request_rate_limit: () => tr('Previše pokušaja. Sačekaj malo.'),
  email_address_not_authorized: () => tr('Slanje mejlova na ovu adresu još nije podešeno.'), signup_disabled: () => tr('Novi nalozi su trenutno zatvoreni.'),
  otp_expired: () => tr('Link je istekao. Zatraži novi.'), flow_state_expired: () => tr('Link je istekao. Zatraži novi.'), flow_state_not_found: () => tr('Otvori link na telefonu na kom si ga zatražio.'), bad_code_verifier: () => tr('Otvori link na telefonu na kom si ga zatražio.'),
};
export function explain(e: unknown): string {
  const a = e as AuthError, known = a?.code && MESSAGES[a.code];
  if (known) return known();
  if (e instanceof AppError) return e.message;
  if (a?.name === 'AuthRetryableFetchError' || e instanceof TypeError) return tr('Nema veze sa serverom. Proveri internet.');
  console.warn('Nalog', a?.code ?? a?.name ?? e);
  return tr('Nije uspelo. Pokušaj ponovo.');
}
const ok = <R extends { data: unknown; error: AuthError | null }>(r: R): Extract<R, { error: null }>['data'] => { if (r.error) throw r.error; return r.data as Extract<R, { error: null }>['data']; };

async function readPlus(s: Session): Promise<void> {
  const key = `plus.${s.user.id}`;
  const until = (v: { do_kada: string | null }[] | null) => !!v?.[0] && (!v[0].do_kada || Date.parse(v[0].do_kada) > Date.now());
  set({ plus: until(JSON.parse((await AsyncStorage.getItem(key)) ?? 'null')) }); // bez interneta važi poslednje što je server rekao
  const r = await fetch(`${BASE}/rest/v1/pretplate?select=do_kada`, { headers: { apikey: KEY, authorization: `Bearer ${s.access_token}` } });
  if (!r.ok) return;
  const v = await r.json(); await AsyncStorage.setItem(key, JSON.stringify(v));
  if (now.stage === 'prijavljen') set({ plus: until(v) });
}

export async function refresh(): Promise<void> {
  const { data: { session }, error } = await auth.getSession();
  if (!session && error) throw error; // bez interneta se ne odjavljuje
  if (!session) { set({ ready: true, stage: 'odjavljen', email: '', factor: null, plus: false }); await setSignedIn(false); return; }
  const factor = session.user.factors?.find(f => f.status === 'verified' && f.factor_type === 'totp')?.id ?? null;
  const level = (await auth.mfa.getAuthenticatorAssuranceLevel()).data;
  const stage: Stage = factor && level?.currentLevel !== 'aal2' ? 'kod' : reset ? 'lozinka' : 'prijavljen';
  set({ ready: true, stage, email: session.user.email ?? '', factor, ...(stage === 'prijavljen' ? {} : { plus: false }) });
  await setSignedIn(stage === 'prijavljen');
  if (stage === 'prijavljen') await readPlus(session).catch(() => {});
}

let started = false;
export function startAccount(): void {
  if (started) return;
  started = true;
  const again = () => { refresh().catch(e => { console.warn('Nalog', e); set({ ready: true }); }); };
  // Unutar ovog poziva auth još drži svoje stanje, pa se čita tek posle njega.
  auth.onAuthStateChange(event => { if (event === 'PASSWORD_RECOVERY') reset = true; setTimeout(again, 0); });
  AppState.addEventListener('change', s => { if (s === 'active') { auth.startAutoRefresh(); again(); } else auth.stopAutoRefresh(); });
}

export async function signIn(email: string, password: string): Promise<void> {
  const r = await auth.signInWithPassword({ email: email.trim(), password });
  if (r.error?.code === 'email_not_confirmed') { ok(await auth.resend({ type: 'signup', email: email.trim(), options: { emailRedirectTo: BACK } })); throw new AppError(tr('Prvo potvrdi mejl. Poslali smo ti novi link.')); }
  ok(r); await refresh();
}
/** true: nalog je odmah aktivan. false: čeka potvrdu mejla. */
export async function signUp(email: string, password: string): Promise<boolean> {
  const { session } = ok(await auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: BACK } }));
  await refresh(); return !!session;
}
export async function forgot(email: string): Promise<void> { ok(await auth.resetPasswordForEmail(email.trim(), { redirectTo: BACK })); }
export async function newPassword(password: string): Promise<void> { ok(await auth.updateUser({ password })); reset = false; await refresh(); }
export async function signOut(): Promise<void> { reset = false; await auth.signOut({ scope: 'local' }); await refresh(); }

/** Link iz mejla: potvrda naloga ili nova lozinka. */
export async function openLink(url: string): Promise<void> {
  const q = new Map(url.split(/[?#&]/).slice(1).map(p => { const [k, v = ''] = p.split('='); return [k, decodeURIComponent(v.replace(/\+/g, ' '))] as const; }));
  if (q.get('error_code')) throw Object.assign(new Error(), { code: q.get('error_code') });
  const code = q.get('code');
  if (code) { ok(await auth.exchangeCodeForSession(code)); await refresh(); }
}

export async function checkCode(code: string): Promise<void> { if (!now.factor) return; ok(await auth.mfa.challengeAndVerify({ factorId: now.factor, code })); await refresh(); }
export type Enroll = { id: string; qr: string; secret: string; uri: string };
export async function startFactor(): Promise<Enroll> {
  const { all } = ok(await auth.mfa.listFactors());
  for (const f of all) if (f.status !== 'verified') await auth.mfa.unenroll({ factorId: f.id }); // započeto, a nezavršeno
  const f = ok(await auth.mfa.enroll({ factorType: 'totp', issuer: 'Pregled', friendlyName: `Pregled ${Date.now()}` }))!;
  return { id: f.id, qr: f.totp.qr_code.slice(f.totp.qr_code.indexOf('<svg')), secret: f.totp.secret, uri: f.totp.uri };
}
export async function finishFactor(id: string, code: string): Promise<void> { ok(await auth.mfa.challengeAndVerify({ factorId: id, code })); await auth.refreshSession(); await refresh(); }
export async function removeFactor(): Promise<void> { if (!now.factor) return; ok(await auth.mfa.unenroll({ factorId: now.factor })); await auth.refreshSession(); await refresh(); }

async function call(name: string, init: RequestInit): Promise<{ status: number; body: { text?: string; error?: string } }> {
  const { session } = ok(await auth.getSession());
  if (!session) throw new AppError(tr('Prijavi se ponovo.'));
  const r = await fetch(`${BASE}/functions/v1/${name}`, { ...init, headers: { apikey: KEY, authorization: `Bearer ${session.access_token}`, 'content-type': 'application/json' } });
  return { status: r.status, body: await r.json().catch(() => ({})) };
}
export async function deleteAccount(): Promise<void> {
  const { status } = await call('nalog', { method: 'DELETE' });
  if (status !== 200) throw new Error(`nalog ${status}`);
  await signOut();
}

const REFUSED: Record<string, () => string> = {
  prijava: () => tr('Prijavi se ponovo.'), kod: () => tr('Prvo upiši kod za prijavu u dva koraka.'), licno: () => tr('Potrošio si današnja AI pitanja. Sutra ih ponovo ima.'), svi: () => tr('AI je danas dostigao zajedničko ograničenje. Sutra ponovo radi.'),
  'nije-podesen': () => tr('Pregled AI još nije uključen na serveru.'), odbijeno: () => tr('AI ne može da odgovori na to. Pokušaj drugim rečima.'), pitanje: () => tr('Pitanje je predugačko.'),
};
setCloud(async ({ system, turns, signal }) => {
  const { body } = await call('ai', { method: 'POST', body: JSON.stringify({ system, turns }), signal }).catch(e => { if (signal.aborted || e instanceof AppError) throw e; throw new AppError(tr('Nema veze sa serverom. Proveri internet.')); });
  if (body.text) return body.text;
  throw new AppError((REFUSED[body.error ?? ''] ?? (() => tr('AI je trenutno zauzet. Pokušaj ponovo za minut.')))());
});
