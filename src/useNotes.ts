// Beleške o korisniku prate nalog: ime, „O tebi" i šta AI pamti. Odluke su u beleske.ts, a ovde su čuvanje, slanje i odjava.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { onLeave, rest, useAccount } from './account';
import { clean, EMPTY, type Notes, same, settle } from './beleske';
import { updateSettings, useStore } from './etcode/state/store';
import { loadStored } from './store';

type Meta = { owner: string; dirty: boolean; /** Upisano bez naloga, vraća se posle odjave. */ stash: Notes | null };
const KEY = 'beleske', FRESH: Meta = { owner: '', dirty: false, stash: null }, left = (uid: string) => `beleske.${uid}`;
type Row = { ime: string; o_meni: string; pamti: string[] };
const pull = async (): Promise<Notes | null> => { const [r] = await rest<Row[]>('profili?select=ime,o_meni,pamti'); return r ? { name: r.ime, about: r.o_meni, memory: r.pamti } : null; };
const push = (uid: string, n: Notes) => { const c = clean(n); return rest('profili?on_conflict=user_id', 'POST', { user_id: uid, ime: c.name, o_meni: c.about, pamti: c.memory }); };

/** `moved` se zove kad beleške na telefonu pređu na drugog korisnika ('' je telefon bez naloga). */
export function useNotes(ready: boolean, name: string, setName: (n: string) => void, moved: (from: string, to: string) => Promise<void>): void {
  const { uid } = useAccount(), loaded = useStore(v => v.loaded), about = useStore(v => v.settings.about), memory = useStore(v => v.settings.memory);
  const meta = useRef<Meta | null>(null), local = useRef<Notes>(EMPTY), base = useRef<Notes | null>(null), at = useRef({ setName, moved }), [round, setRound] = useState(0), chain = useRef(Promise.resolve());
  local.current = { name, about, memory }; at.current = { setName, moved };
  const on = ready && loaded;
  /** Jedno po jedno, da se slanje i zamena ne preteknu. */
  const queue = (job: () => Promise<void>) => (chain.current = chain.current.then(job).catch(e => console.warn('Beleške', e instanceof Error ? e.message : e)));
  const save = (m: Meta) => { meta.current = m; return AsyncStorage.setItem(KEY, JSON.stringify(m)); };
  const put = (n: Notes) => { base.current = n; local.current = n; at.current.setName(n.name); updateSettings({ about: n.about, memory: n.memory, name: '' }); };

  useEffect(() => { if (on && !meta.current) void queue(async () => { meta.current = await loadStored<Meta>(KEY, FRESH); if (!meta.current.dirty) base.current = local.current; setRound(r => r + 1); }); }, [on]);

  useEffect(() => { // prijava, i ponovo svaki put kad se aplikacija otvori
    if (!on || !uid || !round) return;
    const sync = () => queue(async () => {
      const m = meta.current!, kept = m.owner === uid ? null : await loadStored<Notes | null>(left(uid), null), row = kept ?? await pull();
      const r = settle({ owner: m.owner, uid, local: local.current, row, dirty: m.dirty });
      if (!same(r.use, local.current)) put(r.use); else base.current = local.current;
      if (m.owner !== uid) await at.current.moved(m.owner, uid);
      const dirty = r.push || !!kept;
      await save({ owner: uid, dirty, stash: m.owner ? m.stash : r.stash });
      if (dirty) { await push(uid, r.use); await save({ ...meta.current!, dirty: !same(r.use, local.current) }); await AsyncStorage.removeItem(left(uid)); }
    });
    void sync();
    const sub = AppState.addEventListener('change', s => { if (s === 'active') void sync(); });
    return () => sub.remove();
  }, [on, uid, round]);

  useEffect(() => { // izmena na telefonu
    const m = meta.current;
    if (!m?.owner || !base.current && !m.dirty || base.current && same(base.current, local.current)) return;
    base.current = local.current; void save({ ...m, dirty: true });
    const t = setTimeout(() => { if (uid && uid === meta.current?.owner) void queue(async () => { const n = local.current; await push(uid, n); if (same(n, local.current)) await save({ ...meta.current!, dirty: false }); }); }, 1500);
    return () => clearTimeout(t);
  }, [name, about, memory, uid]);

  useEffect(() => onLeave(async who => { // odjava: izmene idu na server, a na telefonu ostaje ono što je bilo pre naloga
    await queue(async () => {
      const m = meta.current; if (m?.owner !== who) return;
      if (m.dirty) await push(who, local.current).catch(() => AsyncStorage.setItem(left(who), JSON.stringify(local.current)));
      put(m.stash ?? EMPTY); await at.current.moved(who, ''); await save(FRESH);
    });
  }), []);
}
