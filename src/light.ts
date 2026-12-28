// Senzor osvetljenja za temu "Po osvetljenju". Radi samo dok je aplikacija otvorena i dok je ta tema izabrana.
import { requireOptionalNativeModule } from 'expo';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { roomDark } from './look';

type Native = { has(): boolean; addListener(name: 'onLight', f: (e: { lux: number }) => void): { remove: () => void } };
const native = requireOptionalNativeModule<Native>('Svetlo');
export const lightSupported = (() => { try { return !!native?.has(); } catch { return false; } })();

/** null dok senzor ne javi vrednost. Tema se menja tek kad novo osvetljenje potraje 2 sekunde. */
export function useRoomDark(on: boolean): boolean | null {
  const [dark, setDark] = useState<boolean | null>(null);
  useEffect(() => {
    if (!on || !native || !lightSupported) { setDark(null); return; }
    let now: boolean | null = null, timer: ReturnType<typeof setTimeout> | undefined, sub: { remove: () => void } | undefined;
    const read = ({ lux }: { lux: number }) => {
      const next = roomDark(lux, now ?? true);
      if (now === null) { now = next; setDark(next); return; }
      if (next === now) { clearTimeout(timer); timer = undefined; } else timer ??= setTimeout(() => { now = next; timer = undefined; setDark(next); }, 2000);
    };
    const stop = () => { sub?.remove(); sub = undefined; clearTimeout(timer); timer = undefined; };
    const start = () => { sub ??= native.addListener('onLight', read); };
    if (AppState.currentState !== 'background') start();
    const app = AppState.addEventListener('change', s => (s === 'active' ? start() : s === 'background' ? stop() : undefined));
    return () => { stop(); app.remove(); };
  }, [on]);
  return dark;
}
