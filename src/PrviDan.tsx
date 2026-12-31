// Ono što bi inače iskakalo pri prvom otvaranju. Mesto se pita na kartici, a obaveštenja tek kad postoji nešto na šta mogu da podsete.
import { useEffect, useState } from 'react';
import { AppState, Platform, Text, View } from 'react-native';
import { myPlace, type Place } from './data';
import { tr } from './i18n';
import { askNotify } from './notify';
import { Btn, f } from './Page';
import type { Settings } from './store';
import { toast } from './toast';
import { Card, Lime, s } from './ui';

/** Dok nov korisnik ne odgovori, prognoza je za početno mesto i to se jasno vidi. */
export function MestoCard({ place, found, choose, keep }: { place: string; found: (p: Place) => void; choose: () => void; keep: () => void }) {
  const [busy, setBusy] = useState(false);
  const locate = async () => {
    if (busy) return; setBusy(true);
    try { const p = await myPlace(); if (p) return found(p); toast(tr('Lokacija nije dozvoljena. Upiši grad ručno.')); choose(); }
    catch { toast(tr('Lokacija nije pronađena. Uključi GPS ili upiši grad.')); }
    finally { setBusy(false); }
  };
  return <Card><Text style={s.title}>{tr`Prognoza je za: ${place}`}</Text><Text style={s.text}>{tr('Ako si negde drugde, Pregled može sam da nađe tvoj grad ili da ga izabereš.')}</Text>
    <View style={f.row}><Lime label={busy ? tr('Sačekaj') : tr('Lociraj me')} onPress={() => { void locate(); }} /><Btn inset label={tr('Izaberi grad')} onPress={choose} /><Btn inset label={tr('Tu sam')} onPress={keep} /></View></Card>;
}

/** Traži dozvolu za obaveštenja jednom, i to kad se upiše prva stvar na koju treba podsetiti. `due` je tačno kad takva postoji, a `calm` kad nijedan prozor nije otvoren. */
export function useAskNotify(value: Settings, set: (f: (s: Settings) => Settings) => void, due: boolean, calm: boolean) {
  const go = value.pitaj.obavestenja && !value.notify && due && calm && Platform.OS !== 'web';
  useEffect(() => {
    if (!go) return;
    const t = setTimeout(() => {
      if (AppState.currentState !== 'active') return;
      askNotify().catch(() => false).then(ok => {
        set(v => ({ ...v, notify: v.notify || ok, pitaj: { ...v.pitaj, obavestenja: false } }));
        if (!ok) toast(tr('Bez obaveštenja podsetnici ne stižu. Uključi ih kad hoćeš u podešavanjima.'));
      });
    }, 900); // da se prvo vidi da je upisano
    return () => clearTimeout(t);
  }, [go]);
}
