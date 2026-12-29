// Prozor preko ekrana. iOS ne otvara novi prozor dok se prethodni još zatvara, pa bi drugi ostao nevidljiv, a dodiri ne bi radili.
// Zato na iPhone-u prozori čekaju u redu. Android i veb to rade sami.
import { useEffect, useRef, useState } from 'react';
import { Modal as Base, type ModalProps, Platform } from 'react-native';
import { initialWindowMetrics, SafeAreaProvider } from 'react-native-safe-area-context';
import { makeQueue } from './red';

const queue = makeQueue();
const CLOSING = 700; // ako iOS ne javi da je prozor zatvoren
function Queued({ visible, onDismiss, children, ...rest }: ModalProps) {
  const id = useRef({}).current, [shown, setShown] = useState(false), was = useRef(false);
  useEffect(() => {
    if (visible) { queue.ask(id, () => { was.current = true; setShown(true); }); return; }
    setShown(false);
    if (!was.current) { queue.free(id); return; } // nije ni stigao na red
    was.current = false;
    const t = setTimeout(() => queue.free(id), CLOSING);
    return () => clearTimeout(t);
  }, [visible, id]);
  useEffect(() => () => queue.free(id), [id]);
  // Prozor je van stabla ekrana, pa mu treba svoja mera za izrez i donju crtu.
  return <Base {...rest} visible={shown} onDismiss={() => { if (!was.current) queue.free(id); onDismiss?.(); }}><SafeAreaProvider initialMetrics={initialWindowMetrics}>{children}</SafeAreaProvider></Base>;
}
export const Modal = Platform.OS === 'ios' ? Queued : Base;
