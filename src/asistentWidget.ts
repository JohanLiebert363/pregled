// Widget „Asistent" sa pokretnim sjajem. Crta ga Android kod u modules/telefon, a ovde se bira šta piše i kako izgleda.
import { requireOptionalNativeModule } from 'expo';
import type { Weather } from './brief';
import { tr } from './i18n';
import { widgetLook, accentOf } from './look';
import type { Settings } from './store';

const native = requireOptionalNativeModule<{ update(data: string): void; check(key: string): boolean }>('AsistentWidget');
/** Dugme sa mikrofonom nosi ključ koji zna samo ovaj telefon, da tuđa veza ne bi mogla da uključi slušanje. */
export const checkTalk = (key: string): boolean => { try { return !!key && !!native?.check(key); } catch { return false; } };
export function updateAssistantWidget(s: Settings, w: Weather | null) {
  if (!native) return;
  const l = widgetLook(s), sun = (w?.days ?? []).map(d => [d.sunrise, d.sunset]);
  try {
    native.update(JSON.stringify({
      says: [tr('Šta ti treba?'), tr('Šta imam danas'), tr('Kakvo je vreme sutra'), tr('Dodaj sutra u 18h trening')], hint: tr('Pitaj bilo šta'), talk: tr('Govori'),
      mode: l.m, sun, back: l.photo ? 255 : parseInt(l.a, 16), round: l.r, accent: l.acc, glow: s.look.glow === 'naglasak' ? accentOf(s.look.accent).onDark : '',
    }));
  } catch (e) { console.warn('Widget nije osvežen', e); }
}
