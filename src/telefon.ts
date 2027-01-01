// Veza sa Android kodom u modules/telefon: AI ugrađen u telefon i traka na zaključanom ekranu. Na webu i u Expo Go toga nema.
import type { Heart } from './spremnost';
import { requireOptionalNativeModule } from 'expo';
import type { BarEntry } from './bar';
import type { PhoneAI, PhoneStatus } from './etcode/core/providers/phone';
import { ImapError, type Line } from './imap';
import type { Offer, Owned } from './cene';
import type { Battery, Usage } from './sadrzaj';
import type { Raw } from './zdravlje';

type Sub = { remove: () => void };
type NativeAI = {
  status(): Promise<PhoneStatus>; prepare(): Promise<void>; warm(): Promise<void>; stop(id: string): void;
  ask(id: string, system: string, turns: { role: string; text: string }[]): Promise<{ text: string; cut: boolean }>;
  addListener(name: 'onText', f: (e: { id: string; text: string }) => void): Sub;
  addListener(name: 'onDownload', f: (e: { done: number; total: number }) => void): Sub;
};
type BarState = { notes: boolean; live: boolean; sdk: number; samsung: boolean };
type NativeBar = { show(entries: string): void; hide(): void; state(): BarState; settings(): void; developer(): boolean };

const ai = requireOptionalNativeModule<NativeAI>('TelefonAI');
const bar = requireOptionalNativeModule<NativeBar>('Traka');

let count = 0;
export const phoneAI: PhoneAI | null = ai && {
  status: () => ai.status(),
  warm: () => ai.warm(),
  async prepare(onProgress) {
    const sub = ai.addListener('onDownload', e => onProgress(e.done, e.total));
    try { await ai.prepare(); } finally { sub.remove(); }
  },
  async ask({ system, turns, signal, onText }) {
    const id = `${++count}`, sub = ai.addListener('onText', e => { if (e.id === id) onText(e.text); }), stop = () => ai.stop(id);
    signal.addEventListener('abort', stop, { once: true });
    try { return await ai.ask(id, system, turns); } finally { sub.remove(); signal.removeEventListener('abort', stop); }
  },
};

export const barSupported = !!bar;
export const barState = (): BarState | null => { try { return bar?.state() ?? null; } catch { return null; } };
export const barSettings = () => { try { bar?.settings(); } catch (e) { console.warn('Podešavanja nisu otvorena', e); } };
/** Otvara opcije za programere. Vraća false ako još nisu otključane, pa se otvorila stranica o telefonu. */
export const barDeveloper = () => { try { return bar?.developer() ?? true; } catch (e) { console.warn('Podešavanja nisu otvorena', e); return true; } };
/** null sklanja traku. */
export function updateBar(entries: BarEntry[] | null) {
  try { if (entries) bar?.show(JSON.stringify(entries)); else bar?.hide(); } catch (e) { console.warn('Traka nije osvežena', e); }
}

type NativeHealth = { state(): HealthState; granted(): Promise<string[]>; ask(): Promise<string[]>; read(days: number): Promise<Raw>; settings(): void; install(): void; revoke(): Promise<void>; askHeart?(): Promise<string[]>; readHeart?(days: number): Promise<Heart> };
/** `instaliraj`: do Androida 13 je Health Connect posebna aplikacija. */
export type HealthState = 'ima' | 'instaliraj' | 'nema';
const zdravlje = requireOptionalNativeModule<NativeHealth>('Zdravlje');
export const healthState = (): HealthState => { try { return zdravlje?.state() ?? 'nema'; } catch { return 'nema'; } };
/** Vraća da li je išta dozvoljeno. Kad je dozvola dvaput odbijena, Android više ne pokazuje prozor. */
export const askHealth = async () => ((await zdravlje?.ask()) ?? []).length > 0;
export const pullHealth = async (days: number): Promise<Raw> => (await zdravlje?.read(days)) ?? { steps: null, sleep: null };
/** Uz korake i san traži i puls. Vraća true ako je dozvoljeno bar nešto od pulsa. */
export const askHeart = async () => ((await zdravlje?.askHeart?.()) ?? []).some(n => ['hrv', 'mirovanje', 'puls'].includes(n));
export const pullHeart = async (days: number): Promise<Heart> => (await zdravlje?.readHeart?.(days)) ?? { hrv: null, rest: null };
export const healthSettings = () => { try { zdravlje?.settings(); } catch (e) { console.warn('Health Connect nije otvoren', e); } };
export const installHealth = () => { try { zdravlje?.install(); } catch (e) { console.warn('Prodavnica nije otvorena', e); } };
export const dropHealth = async () => { await zdravlje?.revoke(); };

type NativeLine = { open(host: string): Promise<number>; read(id: number): Promise<string>; write(id: number, data: string): Promise<void>; close(id: number): void };
const veza = requireOptionalNativeModule<NativeLine>('Veza');
export const mailSupported = !!veza;
/** Šifrovana veza sa serverom za poštu (port 993). Sertifikat i ime servera proverava Android. */
export async function mailLine(host: string): Promise<Line> {
  if (!veza) throw new ImapError('veza');
  const down = (e: unknown) => { throw new ImapError('veza', e instanceof Error ? e.message : ''); }, id = await veza.open(host).catch(down);
  return { read: () => veza.read(id).catch(down), write: d => veza.write(id, d).catch(down), close: () => veza.close(id) };
}

type NativeNotes = { allowed(): boolean; turn(on: boolean, bank: boolean): void; take(): string; settings(): boolean; info(): boolean; shared(key: string): { text?: string; uri?: string } | null; people(names: string[]): string };
const poruke = requireOptionalNativeModule<NativeNotes>('Poruke');
export const notesSupported = !!poruke;
export const notesAllowed = () => { try { return poruke?.allowed() ?? false; } catch { return false; } };
/** `bank`: i plaćanja karticom, za troškove. */
export const notesTurn = (on: boolean, bank: boolean) => { try { poruke?.turn(on, bank); } catch (e) { console.warn('Poruke', e); } };
export const notesTake = (): string => { try { return poruke?.take() ?? '[]'; } catch { return '[]'; } };
export const notesSettings = () => { try { return poruke?.settings() ?? false; } catch { return false; } };
export const notesInfo = () => { try { return poruke?.info() ?? false; } catch { return false; } };
/** Tekst ili slika iz menija Podeli. Ključ važi jednom. */
export const takeShared = (key: string) => { try { return poruke?.shared(key) ?? null; } catch { return null; } };
/** Kad je ko od izabranih ljudi poslednji put pisao ili zvao, po imenu malim slovima. */
export const notesPeople = (names: string[]): Record<string, number> => { try { return JSON.parse(poruke?.people(names) ?? '{}'); } catch { return {}; } };

type NativeDevice = { reminders(): Reminders; exactSettings(): boolean; usageAllowed(): boolean; usageSettings(): boolean; launch(app: string): boolean; usage(): Promise<Usage | null>; batteries(): Promise<Battery[]> };
/** `exact`: podsetnik stiže u minut. `awake`: štednja baterije ne gasi aplikaciju. */
export type Reminders = { exact: boolean; awake: boolean };
const uredjaj = requireOptionalNativeModule<NativeDevice>('Uredjaj');
export const deviceSupported = !!uredjaj;
export const reminderState = (): Reminders | null => { try { return uredjaj?.reminders() ?? null; } catch { return null; } };
export const exactSettings = (): boolean => { try { return uredjaj?.exactSettings() ?? false; } catch { return false; } };
export const usageAllowed = () => { try { return uredjaj?.usageAllowed() ?? false; } catch { return false; } };
export const usageSettings = () => { try { return uredjaj?.usageSettings() ?? false; } catch { return false; } };
export const screenUse = async () => (await uredjaj?.usage()) ?? null;
export const batteries = async () => (await uredjaj?.batteries()) ?? [];
export const launch = (app: 'kuca' | 'gemini') => { try { return uredjaj?.launch(app) ?? false; } catch { return false; } };

/** Ishod kako ga Google javi: 0 je kupljeno, 1 odustao, 7 već ima. */
export type Bill = { code: number; purchases: Owned[] };
type NativeStore = { offers(ids: string[]): Promise<Offer[]>; owned(): Promise<Owned[]>; buy(product: string, offer: string, account: string, oldProduct: string | null, oldToken: string | null): Promise<Bill>; addListener(name: 'onPurchase', f: (e: Bill) => void): Sub };
/** Google Play. Postoji samo na Androidu, a cene ima tek kad je aplikacija u prodavnici. */
export const store = requireOptionalNativeModule<NativeStore>('Placanje');
/** Pozivnice: tekst iz linka preko kog je aplikacija instalirana i otisak telefona. Samo na Androidu. */
export const invite = requireOptionalNativeModule<{ referrer(): Promise<string>; device(): string | null }>('Poziv');

const shortcuts = requireOptionalNativeModule<{ set(data: string): boolean; canAddTile(): boolean; addTile(): boolean }>('Precice');
/** Prečice kad se drži ikona aplikacije. Ista lista se ne šalje dva puta. */
let sent = '';
export const setShortcuts = (list: { id: string; label: string; icon: 'plus' | 'glas' | 'alat' }[]) => { const data = JSON.stringify(list); if (shortcuts && data !== sent && shortcuts.set(data)) sent = data; };
/** Android 13 i noviji sam pita da li da doda pločicu. */
export const canAddTile = () => !!shortcuts?.canAddTile();
export const addTile = () => !!shortcuts?.addTile();
