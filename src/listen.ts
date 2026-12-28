import { ExpoSpeechRecognitionModule as Mic, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { useRef, useState } from 'react';
import { speechCode, tr } from './i18n';

const WHY: Record<string, string> = {
  'not-allowed': 'Dozvoli mikrofon za Pregled u podešavanjima telefona.', 'no-speech': 'Ništa nisam čuo. Pokušaj ponovo.', 'speech-timeout': 'Ništa nisam čuo. Pokušaj ponovo.',
  network: 'Za prepoznavanje govora treba internet.', 'language-not-supported': 'Ovaj telefon ne prepoznaje srpski govor. Upiši komandu.', 'service-not-allowed': 'Prepoznavanje govora nije uključeno na telefonu. Upiši komandu.',
};
/** Sluša jednu komandu na jeziku aplikacije, preko prepoznavanja govora koje telefon već ima. */
export function useListen(done: (text: string) => void, fail: (why: string) => void) {
  const [on, setOn] = useState(false), [heard, setHeard] = useState(''), got = useRef(false);
  useSpeechRecognitionEvent('start', () => setOn(true));
  useSpeechRecognitionEvent('end', () => { setOn(false); setHeard(''); });
  useSpeechRecognitionEvent('result', e => {
    const text = e.results[0]?.transcript?.trim() ?? ''; setHeard(text);
    if (e.isFinal && text && !got.current) { got.current = true; done(text); }
  });
  useSpeechRecognitionEvent('error', e => { setOn(false); if (e.error !== 'aborted' && !got.current) fail(e.error in WHY ? tr(WHY[e.error]) : tr('Prepoznavanje govora nije uspelo. Upiši komandu.')); });
  const start = async () => {
    try {
      if (on) { Mic.stop(); return; }
      if (!Mic.isRecognitionAvailable()) return fail(tr(WHY['service-not-allowed']));
      if (!(await Mic.requestPermissionsAsync()).granted) return fail(tr(WHY['not-allowed']));
      got.current = false; setHeard('');
      Mic.start({ lang: speechCode(), interimResults: true, continuous: false, maxAlternatives: 1 });
    } catch { setOn(false); fail(tr('Prepoznavanje govora nije uspelo. Upiši komandu.')); }
  };
  return { on, heard, start };
}
