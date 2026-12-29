// Ono što asistent radi na telefonu: alarm, kalkulator, glas i pitanje modelu na računaru.
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import { lang, tr } from './i18n';
import { type Action, askPrompt, byName, latin, ollamaBase } from './assistant';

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

const voices: Record<string, Promise<string | null>> = {};
/** Srpski glas nema svaki telefon. Hrvatski i bosanski čitaju isti tekst razumljivo. */
const pickVoice = () => (voices[lang()] ??= Speech.getAvailableVoicesAsync().then(vs => (lang().startsWith('sr') ? ['sr', 'hr', 'bs'] : [lang()]).map(l => vs.find(v => v.language.toLowerCase().startsWith(l))?.language).find(Boolean) ?? null).catch(() => null));
/** Vraća false ako telefon nema glas za izabrani jezik. */
export async function say(text: string, done?: () => void): Promise<boolean> {
  const language = await pickVoice();
  if (!language) return false;
  await Speech.stop().catch(() => {});
  Speech.speak(latin(text).replace(/(\d+)°/g, (_, n) => tr`${n} stepeni`), { language, onDone: done, onStopped: done, onError: done });
  return true;
}
export const hush = () => { Speech.stop().catch(() => {}); };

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
