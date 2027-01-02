import { requireOptionalNativeModule } from 'expo';
import { useRef, useState } from 'react';
import { Animated, Platform } from 'react-native';
import { speechCode, tr } from './i18n';

// Expo Go nema ovaj modul, a sam uvoz bi oborio aplikaciju.
const lib = Platform.OS === 'web' || requireOptionalNativeModule('ExpoSpeechRecognition') ? require('expo-speech-recognition') as typeof import('expo-speech-recognition') : null;
const Mic = lib?.ExpoSpeechRecognitionModule, useSpeechRecognitionEvent: typeof import('expo-speech-recognition').useSpeechRecognitionEvent = lib?.useSpeechRecognitionEvent ?? (() => {});
/** Da li ovaj telefon i ova verzija aplikacije mogu da slušaju. */
export const speechSupported = !!Mic;

const WHY: Record<string, string> = {
  'not-allowed': 'Dozvoli mikrofon za Pregled u podešavanjima telefona.', 'no-speech': 'Ništa nisam čuo. Pokušaj ponovo.', 'speech-timeout': 'Ništa nisam čuo. Pokušaj ponovo.',
  network: 'Za prepoznavanje govora treba internet.', 'language-not-supported': 'Ovaj telefon ne prepoznaje srpski govor. Upiši komandu.', 'service-not-allowed': 'Prepoznavanje govora nije uključeno na telefonu. Upiši komandu.',
};
/** Sluša jednu komandu na jeziku aplikacije, preko prepoznavanja govora koje telefon već ima. */
export function useListen(done: (text: string) => void, fail: (why: string) => void) {
  const [on, setOn] = useState(false), [heard, setHeard] = useState(''), got = useRef(false), mine = useRef(false); // događaji stižu svima, a slušaju i kartica Asistent i prozor sa widgeta: odgovara samo onaj koji je počeo
  const level = useRef(new Animated.Value(0)).current, loud = (toValue: number) => Animated.timing(level, { toValue, duration: 120, useNativeDriver: true }).start();
  useSpeechRecognitionEvent('volumechange', e => mine.current && loud(Math.min(1, Math.max(0, e.value / 9)))); // od -2 do 10, a ispod nule se ne čuje
  useSpeechRecognitionEvent('start', () => mine.current && setOn(true));
  useSpeechRecognitionEvent('end', () => { if (!mine.current) return; mine.current = false; loud(0); setOn(false); setHeard(''); });
  useSpeechRecognitionEvent('result', e => {
    if (!mine.current) return;
    const text = e.results[0]?.transcript?.trim() ?? ''; setHeard(text);
    if (e.isFinal && text && !got.current) { got.current = true; done(text); }
  });
  useSpeechRecognitionEvent('error', e => { if (!mine.current) return; setOn(false); if (e.error !== 'aborted' && !got.current) fail(e.error in WHY ? tr(WHY[e.error]) : tr('Prepoznavanje govora nije uspelo. Upiši komandu.')); });
  const start = async () => {
    if (!Mic) return fail(tr('Glas radi samo u instaliranoj aplikaciji. Upiši komandu.'));
    try {
      if (on) { Mic.stop(); return; }
      if (!Mic.isRecognitionAvailable()) return fail(tr(WHY['service-not-allowed']));
      if (!(await Mic.requestPermissionsAsync()).granted) return fail(tr(WHY['not-allowed']));
      got.current = false; mine.current = true; setHeard('');
      Mic.start({ lang: speechCode(), interimResults: true, continuous: false, maxAlternatives: 1, volumeChangeEventOptions: { enabled: true, intervalMillis: 120 } });
    } catch { setOn(false); fail(tr('Prepoznavanje govora nije uspelo. Upiši komandu.')); }
  };
  /** Prekida bez slanja onoga što je čuo. */
  const cancel = () => { if (!on) return; got.current = true; setOn(false); try { Mic?.abort(); } catch { /* već je stao */ } };
  return { on, heard, start, cancel, level };
}
