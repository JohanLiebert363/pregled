// Firme, klijenti i upiti sa servera, uz kopiju na telefonu za rad bez interneta. Pravila šta ko sme su u bazi.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { getAccount, onLeave, rest } from './account';
import { tr } from './i18n';
import { changed, type Marks, marksOf, READ, type TableName } from './posaoOtisak';
import { type Client, type Event, type Firm, isOpen, type Lead, type Stage } from './posao';
import { type AutoKey, type AutoSet, autoOf, type Doc, type DocState, invoiceFor, nextNumber, type Job, type JobState, type Sent } from './poslovi';

export type Work = { uid: string; firms: Firm[]; clients: Client[]; leads: Lead[]; jobs: Job[]; docs: Doc[]; sent: Sent[]; /** Stigli su i raspored, računi i automatika. */ more: boolean; /** Otisci tabela sa servera u trenutku kad su redovi preuzeti. */ marks: Marks; /** Kad je poslednji put stiglo sa servera. */ at: number; busy: boolean; failed: boolean };
const EMPTY: Work = { uid: '', firms: [], clients: [], leads: [], jobs: [], docs: [], sent: [], more: false, marks: {}, at: 0, busy: false, failed: false }, key = (uid: string) => `posao.${uid}`;
let now = EMPTY;
const listeners = new Set<() => void>();
const set = (p: Partial<Work>) => { now = { ...now, ...p }; listeners.forEach(f => f()); };
export const useWork = () => useSyncExternalStore(f => { listeners.add(f); return () => { listeners.delete(f); }; }, () => now, () => now);
export const getWork = () => now;
let writes = 0; // koliko je puta nešto upisano, da spisak zatražen pre upisa ne skloni novo
const keep = () => { const { uid, firms, clients, leads, jobs, docs, sent, more, marks, at } = now; if (uid) void AsyncStorage.setItem(key(uid), JSON.stringify({ firms, clients, leads, jobs, docs, sent, more, marks, at })).catch(() => {}); };

/** Server vraća najviše hiljadu redova odjednom. */
async function all<T>(path: string): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; from < 10_000; from += 1000) { const part = await rest<T[]>(`${path}&limit=1000&offset=${from}`); out.push(...part); if (part.length < 1000) break; }
  return out;
}
/** Kopija sa telefona, bez mreže. */
export async function openWork(uid: string): Promise<void> {
  if (now.uid === uid) return;
  set({ ...EMPTY, uid });
  try { const v = JSON.parse((await AsyncStorage.getItem(key(uid))) ?? 'null'); if (v && now.uid === uid && !now.at) set(v); } catch { /* stiže sa servera */ }
}
export async function loadWork(): Promise<void> {
  const { uid } = getAccount(); if (!uid) return;
  await openWork(uid); if (now.busy) return;
  set({ busy: true });
  try {
    for (let i = 0; i < 3; i++) { const before = writes; await fetchWork(uid); if (writes === before || now.uid !== uid) break; }
  } catch (e) { console.warn('Posao', e instanceof Error ? e.message : e); if (now.uid === uid) set({ failed: true }); }
  finally { if (now.uid === uid) set({ busy: false }); }
}
const CORE = ['firme', 'klijenti', 'upiti'] as const, EXTRA = ['poslovi', 'dokumenti', 'automatika_dnevnik'] as const;
/** Server prvo kaže otisak svake tabele, pa se preuzimaju samo one koje su se promenile. Otisak se uzima pre redova: ako se nešto promeni usred čitanja, sledeći put se ta tabela uzme ponovo. */
async function fetchWork(uid: string): Promise<void> {
  const before = writes, said = await rest('rpc/posao_otisak', 'POST', {}).catch(e => { if ((e as { baza?: string }).baza === 'PGRST202') return null; throw e; }); // server još nema tu funkciju, pa se uzima sve
  const marks = marksOf(said), old = now.marks, got: Partial<Record<TableName, unknown[]>> = {};
  const pull = (names: readonly TableName[]) => Promise.all(names.filter(t => changed(t, old, marks)).map(async t => [t, await all<unknown>(`${t}?${READ[t]}`)] as const));
  const [core, extra] = await Promise.all([pull(CORE), pull(EXTRA).catch(e => { console.warn('Posao, raspored', e instanceof Error ? e.message : e); return null; })]); // klijenti i upiti rade i ako raspored i računi ne stignu
  if (now.uid !== uid || writes !== before) return;
  for (const [t, rows] of [...core, ...(extra ?? [])]) got[t] = rows;
  const next = { ...old }; for (const t of [...CORE, ...(extra ? EXTRA : [])]) next[t] = marks[t] ?? '';
  set({ ...Object.fromEntries(Object.entries(got).map(([t, rows]) => [LIST[t as TableName], rows])), marks: next, more: now.more || !!extra, at: Date.now(), failed: false }); keep();
}

type Table = { firme: Firm; klijenti: Client; upiti: Lead; poslovi: Job; dokumenti: Doc; automatika_dnevnik: Sent };
const LIST = { firme: 'firms', klijenti: 'clients', upiti: 'leads', poslovi: 'jobs', dokumenti: 'docs', automatika_dnevnik: 'sent' } as const;
/** Novi red ako nema `id`. Vraća red kako ga je server sačuvao. */
export async function saveRow<K extends keyof Table>(table: K, row: Partial<Table[K]>): Promise<Table[K]> {
  const { id, ...rest_ } = row as { id?: string }, uid = now.uid; writes++;
  const [got] = id ? await rest<Table[K][]>(`${table}?id=eq.${encodeURIComponent(id)}`, 'PATCH', rest_) : await rest<Table[K][]>(table, 'POST', rest_);
  writes++; if (!got) throw new Error(tr('Ovo je u međuvremenu obrisano.'));
  const list = now[LIST[table]] as Table[K][];
  if (now.uid === uid) { set({ [LIST[table]]: id ? list.map(r => (r.id === id ? { ...r, ...got } : r)) : table === 'upiti' || table === 'poslovi' || table === 'dokumenti' || table === 'automatika_dnevnik' ? [got, ...list] : [...list, got] }); keep(); }
  return got;
}
/** Sa firmom idu i njeni klijenti, a sa klijentom i njegovi upiti. */
export async function dropRow(table: keyof Table, id: string): Promise<void> {
  writes++; await rest(`${table}?id=eq.${encodeURIComponent(id)}`, 'DELETE'); writes++;
  const firm = table === 'firme', client = table === 'klijenti', left = <T extends { id: string; firma_id: string; klijent_id: string }>(own: keyof Table, list: T[]) => list.filter(r => !(table === own ? r.id === id : client ? r.klijent_id === id : firm && r.firma_id === id));
  // Kad se obriše upit ili posao, dokument ostaje, samo bez te veze.
  const free = <T extends { upit_id: string | null }>(r: T): T => (table === 'upiti' && r.upit_id === id ? { ...r, upit_id: null } : r);
  set({
    firms: now.firms.filter(f => !(firm && f.id === id)), clients: now.clients.filter(c => !(client ? c.id === id : firm && c.firma_id === id)), leads: left('upiti', now.leads),
    jobs: left('poslovi', now.jobs).map(free), docs: left('dokumenti', now.docs).map(free).map(d => (table === 'poslovi' && d.posao_id === id ? { ...d, posao_id: null } : d)), sent: now.sent.filter(q => !(table === 'automatika_dnevnik' ? q.id === id : firm && q.firma_id === id)),
  }); keep();
}
export const setStage = (l: Lead, faza: Stage, razlog?: string) => saveRow('upiti', { id: l.id, faza, ...(razlog ? { razlog } : {}) });
export const history = (lead: string) => rest<Event[]>(`istorija?upit_id=eq.${encodeURIComponent(lead)}&select=id,vrsta,tekst,napravljeno&order=napravljeno.desc&limit=100`);
export const addNote = (lead: string, tekst: string, vrsta: 'beleska' | 'kontakt' = 'beleska') => rest<Event[]>('istorija', 'POST', { upit_id: lead, vrsta, tekst });

/** Zapamti da je poruka poslata ili sklonjena, da se ne ponudi ponovo. */
export async function mark(firma_id: string, kljuc: string, meta: string, ishod: Sent['ishod']): Promise<void> {
  const old = now.sent.find(q => q.kljuc === kljuc && q.meta === meta); if (old?.ishod === 'poslato') return;
  try { await saveRow('automatika_dnevnik', old ? { id: old.id, ishod, napravljeno: new Date().toISOString() } : { firma_id, kljuc, meta, ishod }); } catch (e) { if (!taken(e)) throw e; } // već zapisano sa drugog telefona
}
const taken = (e: unknown) => (e as { baza?: string })?.baza === '23505';
/** Poruka je otišla. Nov upit na koji je odgovoreno više ne čeka odgovor. */
export async function told(firma_id: string, kljuc: string, meta: string): Promise<void> {
  await mark(firma_id, kljuc, meta, 'poslato');
  const l = kljuc === 'hvala' || kljuc === 'prilika-odgovor' ? now.leads.find(q => q.id === meta) : undefined; if (l?.faza === 'nov') await setStage(l, 'kontakt');
}
/** Nov termin traži novu potvrdu i nov podsetnik. */
export async function forgetTerm(job: string): Promise<void> {
  const old = (q: Sent) => q.meta === job && (q.kljuc === 'potvrda' || q.kljuc === 'sutra'); if (!now.sent.some(old)) return;
  const { uid } = now; writes++; await rest(`automatika_dnevnik?meta=eq.${encodeURIComponent(job)}&kljuc=in.(potvrda,sutra)&select=id`, 'DELETE'); writes++;
  if (now.uid === uid) { set({ sent: now.sent.filter(q => !old(q)) }); keep(); }
}
/** Nov dokument. Ako je drugi telefon u međuvremenu uzeo isti broj, uzima se sledeći. */
export async function newDoc(d: Partial<Doc> & Pick<Doc, 'firma_id' | 'vrsta' | 'broj'>): Promise<Doc> {
  try { return await saveRow('dokumenti', d); } catch (e) {
    if (!taken(e)) throw e;
    const used = await all<Pick<Doc, 'firma_id' | 'vrsta' | 'broj'>>(`dokumenti?select=firma_id,vrsta,broj&firma_id=eq.${encodeURIComponent(d.firma_id)}&vrsta=eq.${d.vrsta}&order=id`);
    return saveRow('dokumenti', { ...d, broj: nextNumber(used, d.firma_id, d.vrsta, new Date().getFullYear()) });
  }
}
/** Promena statusa na terenu. Uz gotov posao ide nacrt računa, a upit se zatvara kao dobijen. Vraća napravljen račun. */
const moving = new Set<string>(); // dva brza dodira ne prave dva računa
export async function moveJob(j: Job, status: JobState): Promise<Doc | null> {
  if (moving.has(j.id)) return null; moving.add(j.id);
  try { return await move(j, status); } finally { moving.delete(j.id); }
}
async function move(j: Job, status: JobState): Promise<Doc | null> {
  const got = await saveRow('poslovi', { id: j.id, status });
  if (status !== 'gotov') return null;
  const l = now.leads.find(q => q.id === j.upit_id); if (l && isOpen(l)) await setStage(l, 'dobijen');
  const d = autoOf(now.firms.find(f => f.id === j.firma_id), 'racun').on ? invoiceFor(now, { ...j, ...got }, new Date()) : null;
  return d && newDoc(d);
}
/** Promena stanja ponude ili računa. Upit prati ponudu, ali se već dogovoren ne vraća unazad. */
export async function moveDoc(d: Doc, status: DocState): Promise<void> {
  await saveRow('dokumenti', { id: d.id, status });
  const l = d.vrsta === 'ponuda' ? now.leads.find(q => q.id === d.upit_id) : undefined;
  if (l && status === 'poslat' && (l.faza === 'nov' || l.faza === 'kontakt')) await setStage(l, 'ponuda');
  if (l && status === 'prihvacen' && l.faza !== 'dogovor' && l.faza !== 'dobijen') await setStage(l, 'dogovor');
}
let autos: Promise<unknown> = Promise.resolve();
/** Prekidač se odmah pomeri, a upisi idu jedan za drugim, da drugi ne poništi prvi. */
export function setAuto(f: Firm, key: AutoKey, v: AutoSet): Promise<unknown> {
  const own = () => now.firms.find(q => q.id === f.id) ?? f, old = own().automatika?.[key], put = (to: AutoSet | undefined) => set({ firms: now.firms.map(q => (q.id === f.id ? { ...q, automatika: { ...q.automatika, [key]: to } } : q)) });
  const next = { ...old, ...v }; put(next);
  const job = autos.then(async () => {
    const latest = { ...own().automatika };
    try { writes++; const [got] = await rest<Firm[]>(`firme?id=eq.${encodeURIComponent(f.id)}`, 'PATCH', { automatika: latest }); writes++; if (!got) throw new Error(tr('Ovo je u međuvremenu obrisano.')); keep(); } catch (e) { if (own().automatika?.[key] === next) put(old); throw e; }
  });
  autos = job.catch(() => {}); return job;
}

onLeave(async uid => { if (now.uid === uid) set(EMPTY); await AsyncStorage.removeItem(key(uid)); });
