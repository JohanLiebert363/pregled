// Koraci i san za ekran: čitaju se kad se aplikacija otvori i dok je otvorena. Ostaju samo u memoriji.
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { DEMO } from './demo';
import { askHealth, dropHealth, healthState, pullHealth } from './telefon';
import { demoHealth, type Health, readHealth, WEEK } from './zdravlje';

export type HealthApi = { /** Povezano u aplikaciji. */ on: boolean; state: ReturnType<typeof healthState>; data: Health | null; failed: boolean; /** Android više ne pokazuje prozor za dozvolu. */ blocked: boolean; connect: () => Promise<void>; disconnect: () => Promise<void>; refresh: () => Promise<void> };

export function useHealth(ready: boolean, on: boolean, set: (on: boolean) => void): HealthApi {
  const [state, setState] = useState<HealthApi['state']>(DEMO ? 'ima' : 'nema'), [data, setData] = useState<Health | null>(null), [failed, setFailed] = useState(false), [blocked, setBlocked] = useState(false), run = useRef(0);
  const refresh = useCallback(async () => {
    const id = ++run.current;
    if (!on) { setData(null); return; }
    try {
      const now = new Date(), raw = DEMO ? demoHealth(now) : await pullHealth(WEEK);
      if (id !== run.current) return;
      setData(raw.steps || raw.sleep ? readHealth(raw, now) : null); setFailed(false);
    } catch (e) { console.warn('Zdravlje nije pročitano:', e instanceof Error ? e.message : String(e)); if (id === run.current) setFailed(true); }
  }, [on]);
  useEffect(() => {
    if (!ready) return;
    const look = () => { if (AppState.currentState !== 'active') return; if (!DEMO) setState(healthState()); void refresh(); };
    look(); const sub = AppState.addEventListener('change', look), t = setInterval(look, 2 * 60e3);
    return () => { sub.remove(); clearInterval(t); };
  }, [ready, refresh]);
  const connect = async () => {
    const ok = DEMO || await askHealth().catch(() => false);
    setBlocked(!ok); if (!ok) return;
    if (on) await refresh(); else set(true);
  };
  const disconnect = async () => { set(false); setData(null); if (!DEMO) await dropHealth().catch(e => console.warn('Dozvola nije vraćena', e)); };
  return { on, state, data, failed, blocked, connect, disconnect, refresh };
}
