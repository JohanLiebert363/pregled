import { useEffect, useRef, useState } from 'react';
import { type Place, searchPlace } from './data';
import { tr } from './i18n';

/** Pretraga grada dok se kuca, jer na polju nema dugmeta. Od dva slova traži tek kad se potvrdi na tastaturi. */
export function usePlaces() {
  const [q, setQ] = useState(''), [found, setFound] = useState<(Place & { region: string })[] | null>(null), [busy, setBusy] = useState(false), [msg, setMsg] = useState(''), turn = useRef(0);
  const reset = () => { turn.current++; setQ(''); setFound(null); setMsg(''); setBusy(false); };
  const search = async (text = q) => {
    const word = text.trim(); if (word.length < 2) return;
    const mine = ++turn.current; setBusy(true); setMsg(''); // stari odgovor koji zakasni se odbacuje
    try { const r = await searchPlace(word); if (mine !== turn.current) return; setFound(r); if (!r.length) setMsg(tr('Nema mesta sa tim imenom.')); }
    catch { if (mine === turn.current) setMsg(tr('Pretraga nije uspela. Proveri internet.')); }
    if (mine === turn.current) setBusy(false);
  };
  const done = useRef('');
  useEffect(() => {
    if (!q.trim()) { turn.current++; setFound(null); setMsg(''); setBusy(false); done.current = ''; return; }
    if (q.trim().length < 3 || q.trim() === done.current) return;
    const id = setTimeout(() => { done.current = q.trim(); void search(q); }, 600); return () => clearTimeout(id);
  }, [q]);
  return { q, setQ, found, busy, msg, reset, search: () => { done.current = q.trim(); void search(); } };
}
