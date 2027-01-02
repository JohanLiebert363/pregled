// Pošta za planove Pro i Business: telefon sam čita novu poštu preko IMAP-a, a AI na serveru je sažme. Lozinka je samo u sigurnom skladištu telefona i ide samo serveru za poštu.
// Ništa iz mejla ne pokreće radnju: tekst mejla piše neko drugi, pa može samo da se prikaže.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { useSyncExternalStore } from 'react';
import { getAccount, onLeave, readMails } from './account';
import { secrets } from './etcode/state/secrets';
import { fetchNew, ImapError, type Seen, validHost } from './imap';
import { type Mail, parseMail } from './mejl';
import { clientByMail } from './posao';
import { getWork, openWork } from './posaoData';
import { handle } from './poruke';
import { mailLine } from './telefon';
import { tr } from './i18n';

export type MailItem = Mail & { id: string; note: string; todo: string; kind: 'posao' | 'licno' | 'ostalo'; hot: boolean; read: boolean };
type Box = { email: string; host: string; password: string };
export type Inbox = { uid: string; /** Prazno dok pošta nije povezana. */ email: string; items: MailItem[]; seen: Seen | null; at: number; busy: boolean; error: string };
const EMPTY: Inbox = { uid: '', email: '', items: [], seen: null, at: 0, busy: false, error: '' }, KEEP = 100, KEPT_TEXT = 1500;
const key = (uid: string) => `posta.${uid}`;
let now = EMPTY;
const listeners = new Set<() => void>();
const set = (p: Partial<Inbox>) => { now = { ...now, ...p }; listeners.forEach(f => f()); };
const keep = () => { const { uid, email, items, seen, at, error } = now; return uid ? AsyncStorage.setItem(key(uid), JSON.stringify({ email, items, seen, at, error })) : Promise.resolve(); };
export const getInbox = () => now;
export const useInbox = () => useSyncExternalStore(f => { listeners.add(f); return () => { listeners.delete(f); }; }, () => now, () => now);

export async function openInbox(uid: string): Promise<void> {
  if (now.uid === uid) return;
  set({ ...EMPTY, uid });
  try { const v = JSON.parse((await AsyncStorage.getItem(key(uid))) ?? 'null'); if (v && now.uid === uid) set(v); } catch { /* prazno sanduče */ }
}
const box = async (uid: string): Promise<Box | null> => { try { return JSON.parse((await secrets.get(key(uid))) ?? 'null'); } catch { return null; } };
const explain = (e: unknown): string => {
  if (!(e instanceof ImapError)) return e instanceof Error && e.name === 'AppError' ? e.message : tr('Pošta nije pročitana. Pokušaj ponovo.');
  return e.kind === 'prijava' ? tr('Server za poštu nije prihvatio mejl ili lozinku. Proveri da je to lozinka za aplikacije.') : e.kind === 'veza' ? tr('Server za poštu se ne javlja. Proveri internet i ime servera.') : tr('Server za poštu je odgovorio neočekivano.');
};

/** Proveri prijavu, pa tek onda sačuvaj. */
export async function connectBox(b: Box): Promise<void> {
  const { uid, plan } = getAccount();
  if (!uid || plan === 'free') throw new Error(tr('Za ovo treba plan Pro ili Business.'));
  const host = b.host.trim().toLowerCase(), email = b.email.trim(), password = /gmail|googlemail/.test(host) ? b.password.replace(/\s/g, '') : b.password;
  if (!validHost(host)) throw new Error(tr('Proveri ime servera, na primer imap.firma.rs.'));
  await openInbox(uid);
  let first; try { first = await fetchNew(await mailLine(host), email, password, null); } catch (e) { throw new Error(explain(e)); }
  await secrets.set(key(uid), JSON.stringify({ email, host, password } satisfies Box));
  // Prva poruka u redu je starija od svih pročitanih, pa ih sledeća provera uzme zajedno sa sažetkom.
  set({ email, items: [], seen: first.mails.length ? { validity: first.seen.validity, last: first.mails[0].uid - 1 } : first.seen, at: 0, error: '' }); await keep();
}
export async function disconnectBox(uid = now.uid): Promise<void> {
  await secrets.remove(key(uid)); await AsyncStorage.removeItem(key(uid));
  if (now.uid === uid) set({ ...EMPTY, uid });
}
export function markRead(id: string): void { if (now.items.some(m => m.id === id && !m.read)) { set({ items: now.items.map(m => (m.id === id ? { ...m, read: true } : m)) }); void keep(); } }
export function dropMail(id: string): void { set({ items: now.items.filter(m => m.id !== id) }); void keep(); }

let running: Promise<void> | null = null;
/** Pročita novo, sažme i javi. Druga provera u isto vreme čeka prvu. */
export const checkMail = (): Promise<void> => (running ??= check().finally(() => { running = null; }));
async function check(): Promise<void> {
  const { uid, plan } = getAccount();
  if (!uid || plan === 'free') return;
  const work = plan === 'business'; // klijente i upite ima samo Business
  await openInbox(uid); if (work) await openWork(uid);
  const b = await box(uid); if (!b || now.uid !== uid) return;
  const quiet = now.at === 0; // prvi put se ne javlja o starim mejlovima
  set({ busy: true });
  try {
    const { mails, seen } = await fetchNew(await mailLine(b.host), b.email, b.password, now.seen), fresh: MailItem[] = [];
    if (mails.length) {
      const read = mails.map(m => ({ id: `${seen.validity}.${m.uid}`, ...parseMail(m.raw, m.at) }));
      const notes = await readMails(read.map(m => ({ od: `${m.name} <${m.from}>`, naslov: m.subject, datum: m.at ? new Date(m.at).toISOString().slice(0, 16) : '', tekst: m.text }))).catch(e => { console.warn('Pošta', e instanceof Error ? e.message : e); return []; });
      for (const [i, m] of read.entries()) {
        const n = notes.find(q => q.i === i), client = work && !!clientByMail(getWork().clients, m.from);
        // Bez AI-ja mejl i dalje stiže, sa početkom teksta umesto sažetka.
        fresh.push({ ...m, text: m.text.slice(0, KEPT_TEXT), note: n?.sazetak ?? m.text.replace(/\s+/g, ' ').slice(0, 160), todo: n?.uradi ?? '', kind: client ? 'posao' : n?.vrsta ?? 'ostalo', hot: client || !!n?.vazno, read: false });
      }
    }
    if (now.uid !== uid || !(await secrets.get(key(uid)))) return; // odjava ili prekid veze usred čitanja
    if (!quiet) void handle(fresh.map(m => ({ app: tr('Mejl'), from: m.name || m.from, text: `${m.subject}.\n${m.text}`, at: m.at || Date.now(), kind: 'mejl' as const }))).catch(() => {});
    const ids = new Set(fresh.map(m => m.id));
    set({ items: [...fresh.reverse(), ...now.items.filter(m => !ids.has(m.id))].slice(0, KEEP), seen, at: Date.now(), error: '' }); await keep();
    if (!quiet) await announce(fresh.filter(m => m.hot || m.kind === 'posao')).catch(e => console.warn('Obaveštenje', e));
  } catch (e) { if (now.uid === uid) { set({ error: explain(e) }); await keep(); } }
  finally { if (now.uid === uid) set({ busy: false }); }
}

async function announce(mails: MailItem[]): Promise<void> {
  if (Platform.OS === 'web' || !mails.length) return;
  const N = require('expo-notifications') as typeof import('expo-notifications');
  await N.setNotificationChannelAsync('posta', { name: tr('Mejl'), importance: N.AndroidImportance.HIGH, lockscreenVisibility: N.AndroidNotificationVisibility.PRIVATE });
  const many = mails.length > 3, list = many ? [{ title: tr`Novih mejlova: ${mails.length}`, body: mails.slice(0, 5).map(m => `${m.name}: ${m.subject}`).join('\n') }] : mails.map(m => ({ title: m.name, body: m.todo ? `${m.note} ${m.todo}.`.replace('..', '.') : m.note }));
  for (const c of list) await N.scheduleNotificationAsync({ content: { ...c, data: { url: 'pregled://posta' } }, trigger: { channelId: 'posta' } });
}

onLeave(async uid => { await disconnectBox(uid); set(EMPTY); });
