// Ono što asistent radi na telefonu: alarm, kalkulator, glas i pitanje modelu na računaru.
import { requireOptionalNativeModule } from 'expo';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import { type Action, askPrompt, byName, ollamaBase } from './assistant';
import { pickVoice, sentences, type Voice, type VoiceChoice } from './glas';

const intent = async (action: string, params = {}) => {
  if (Platform.OS !== 'android') throw new Error('Samo Android');
  const I = require('expo-intent-launcher') as typeof import('expo-intent-launcher');
  await I.startActivityAsync(action, params);
};
/** iPhone ne dozvoljava aplikacijama da naviju alarm ili otvore kalkulator. */
export const alarmSupported = Platform.OS !== 'ios';
/** Alarm ide u aplikaciju Sat, pa zvoni i kada je Pregled zatvoren ili telefon uspava aplikacije. */
export function setAlarm(at: number, label: string) {
  const d = new Date(at);
  return intent('android.intent.action.SET_ALARM', { extra: {
    'android.intent.extra.alarm.HOUR': d.getHours(), 'android.intent.extra.alarm.MINUTES': d.getMinutes(),
    'android.intent.extra.alarm.MESSAGE': label, 'android.intent.extra.alarm.SKIP_UI': true } });
}
export const showAlarms = () => intent('android.intent.action.SHOW_ALARMS');
export const openCalculator = () => intent('android.intent.action.MAIN', { category: 'android.intent.category.APP_CALCULATOR' });

type Glas = { voices(): Promise<Voice[]>; speak(parts: string[], voice: string, rate: number): Promise<number>; fetch(voice: string): Promise<boolean>; stop(): void; settings(): boolean; addListener(name: 'onEnd', f: (e: { id: number; failed: boolean }) => void): unknown };
const native = Platform.OS === 'android' ? requireOptionalNativeModule<Glas>('Glas') : null;
let choice: VoiceChoice = { id: '', rate: 1 }, voices: Promise<Voice[]> | null = null, turn = 0;
/** Čitanje koje traje: šta treba javiti kad se završi, i šta probati ako glas zakaže. */
let now: { id: number; done?: () => void; again?: () => void } | null = null;
const finish = () => { const d = now?.done; now = null; d?.(); };
native?.addListener('onEnd', ({ id, failed }) => { if (now?.id !== id) return; if (failed && now.again) now.again(); else finish(); });
export const setVoice = (v: VoiceChoice) => { choice = v; };
const listVoices = async (): Promise<Voice[]> => {
  if (native) { const v = await native.voices().catch(() => []); if (v.length) return v; }
  return (await Speech.getAvailableVoicesAsync()).map(v => ({ id: v.identifier, lang: v.language, quality: v.quality === Speech.VoiceQuality.Enhanced ? 400 : 300, net: false }));
};
/** `fresh`: korisnik je možda upravo preuzeo nov glas. */
export const allVoices = (fresh = false): Promise<Voice[]> => { if (fresh || !voices) { const p = listVoices().catch(() => []); voices = p; void p.then(v => { if (!v.length && voices === p) voices = null; }); } return voices; };
/** Besplatno preuzimanje glasa, u pozadini. */
export const fetchVoice = async (id: string): Promise<boolean> => { hush(); return (await native?.fetch(id).catch(() => false)) ?? false; };
export const voiceSettingsSupported = !!native;
export const voiceSettings = (): boolean => { try { return native?.settings() ?? false; } catch { return false; } };

/** Vraća false ako telefon nema glas za izabrani jezik. */
export async function say(text: string, done?: () => void): Promise<boolean> {
  hush(); const mine = turn, parts = sentences(text), all = await allVoices(), v = pickVoice(all, choice.id);
  if (mine !== turn) return true; // u međuvremenu je traženo nešto drugo
  if (!v) return false;
  if (!parts.length) { done?.(); return true; }
  const start = async (voice: Voice): Promise<boolean> => {
    // Glas preko interneta ume da zakaže, pa se čitanje nastavi onim koji je na telefonu.
    const other = voice.net ? pickVoice(all.filter(q => !q.net)) : null, again = other ? () => { void start(other).then(ok => { if (!ok && mine === turn) finish(); }); } : undefined;
    const id = native ? await native.speak(parts, voice.id, choice.rate).catch(() => 0) : 0;
    if (mine !== turn) return true;
    if (id) { now = { id, done, again }; return true; }
    if (other) return start(other);
    now = { id: -1, done };
    const end = () => { if (mine === turn) finish(); };
    Speech.speak(parts.join(' '), { language: voice.lang, ...(native ? {} : { voice: voice.id }), rate: choice.rate, onDone: end, onStopped: end, onError: end });
    return true;
  };
  return start(v);
}
export const hush = () => { turn++; try { native?.stop(); } catch { /* glas se još pokreće */ } Speech.stop().catch(() => {}); finish(); };

async function json(url: string, ms: number, body?: object) {
  const ctl = new AbortController(), id = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctl.signal, ...(body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } finally { clearTimeout(id); }
}
/** Pita Ollamu na računaru. Model samo bira ime sa liste ili odgovara tekstom, ništa sam ne pokreće. */
export async function askModel(address: string, text: string): Promise<{ action: Action | null; answer: string }> {
  const base = ollamaBase(address);
  if (!base) throw new Error('adresa');
  const model = (await json(`${base}/api/tags`, 5000)).models?.[0]?.name;
  if (!model) throw new Error('Nema modela');
  const r = await json(`${base}/api/generate`, 60000, { model, prompt: askPrompt(text), stream: false, format: 'json', options: { temperature: 0 } });
  const v = JSON.parse(r.response);
  return { action: byName(v?.komanda), answer: typeof v?.odgovor === 'string' ? v.odgovor.trim().slice(0, 600) : '' };
}
