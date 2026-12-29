// Firme, klijenti i upiti sa servera, uz kopiju na telefonu za rad bez interneta. Pravila šta ko sme su u bazi.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { getAccount, onLeave, rest } from './account';
import type { Client, Event, Firm, Lead, Stage } from './posao';

export type Work = { uid: string; firms: Firm[]; clients: Client[]; leads: Lead[]; /** Kad je poslednji put stiglo sa servera. */ at: number; busy: boolean; failed: boolean };
const EMPTY: Work = { uid: '', firms: [], clients: [], leads: [], at: 0, busy: false, failed: false }, key = (uid: string) => `posao.${uid}`;
let now = EMPTY;
const listeners = new Set<() => void>();
const set = (p: Partial<Work>) => { now = { ...now, ...p }; listeners.forEach(f => f()); };
export const useWork = () => useSyncExternalStore(f => { listeners.add(f); return () => { listeners.delete(f); }; }, () => now, () => now);
export const getWork = () => now;
const keep = () => { const { uid, firms, clients, leads, at } = now; if (uid) void AsyncStorage.setItem(key(uid), JSON.stringify({ firms, clients, leads, at })).catch(() => {}); };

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
    const [firms, clients, leads] = await Promise.all([
      all<Firm>('firme?select=id,naziv,mejl,telefon,valuta&order=napravljeno,id'), all<Client>('klijenti?select=id,firma_id,ime,mejl,telefon,adresa,beleska&order=ime,id'),
      all<Lead>('upiti?select=id,firma_id,klijent_id,posao,poruka,izvor,faza,vrednost,razlog,podseti,podseti_sta,javljeno,zatvoreno,napravljeno&order=napravljeno.desc,id'),
    ]);
    if (now.uid !== uid) return;
    set({ firms, clients, leads, at: Date.now(), failed: false }); keep();
  } catch (e) { console.warn('Posao', e instanceof Error ? e.message : e); if (now.uid === uid) set({ failed: true }); }
  finally { if (now.uid === uid) set({ busy: false }); }
}

type Table = { firme: Firm; klijenti: Client; upiti: Lead };
const LIST = { firme: 'firms', klijenti: 'clients', upiti: 'leads' } as const;
/** Novi red ako nema `id`. Vraća red kako ga je server sačuvao. */
export async function saveRow<K extends keyof Table>(table: K, row: Partial<Table[K]>): Promise<Table[K]> {
  const { id, ...rest_ } = row as { id?: string }, uid = now.uid;
  const [got] = id ? await rest<Table[K][]>(`${table}?id=eq.${encodeURIComponent(id)}`, 'PATCH', rest_) : await rest<Table[K][]>(table, 'POST', rest_);
  if (!got) throw new Error('Red ne postoji');
  const list = now[LIST[table]] as Table[K][];
  if (now.uid === uid) { set({ [LIST[table]]: id ? list.map(r => (r.id === id ? { ...r, ...got } : r)) : table === 'upiti' ? [got, ...list] : [...list, got] }); keep(); }
  return got;
}
/** Sa firmom idu i njeni klijenti, a sa klijentom i njegovi upiti. */
export async function dropRow(table: keyof Table, id: string): Promise<void> {
  await rest(`${table}?id=eq.${encodeURIComponent(id)}`, 'DELETE');
  set({
    firms: now.firms.filter(f => !(table === 'firme' && f.id === id)), clients: now.clients.filter(c => !(table === 'klijenti' ? c.id === id : table === 'firme' && c.firma_id === id)),
    leads: now.leads.filter(l => !(table === 'upiti' ? l.id === id : table === 'klijenti' ? l.klijent_id === id : l.firma_id === id)),
  }); keep();
}
export const setStage = (l: Lead, faza: Stage, razlog?: string) => saveRow('upiti', { id: l.id, faza, ...(razlog ? { razlog } : {}) });
export const history = (lead: string) => rest<Event[]>(`istorija?upit_id=eq.${encodeURIComponent(lead)}&select=id,vrsta,tekst,napravljeno&order=napravljeno.desc&limit=100`);
export const addNote = (lead: string, tekst: string, vrsta: 'beleska' | 'kontakt' = 'beleska') => rest<Event[]>('istorija', 'POST', { upit_id: lead, vrsta, tekst });

onLeave(async uid => { if (now.uid === uid) set(EMPTY); await AsyncStorage.removeItem(key(uid)); });
