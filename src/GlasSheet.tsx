// Glas kojim asistent čita: izbor, brzina i proba. Glasove daje telefon, pa ne koštaju ništa.
import { useEffect, useState } from 'react';
import { ActivityIndicator, AppState, Text, View } from 'react-native';
import { named, pickVoice, RATES, type Voice, type VoiceChoice, voicesFor } from './glas';
import { Icon } from './icons';
import { Btn, f, Page } from './Page';
import { allVoices, fetchVoice, hush, say, setVoice, voiceSettings, voiceSettingsSupported } from './phone';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { toast } from './toast';
import { Chip } from './ui';
import { tr } from './i18n';

export function GlasSheet({ open, close, value, set }: { open: boolean; close: () => void; value: VoiceChoice; set: (v: VoiceChoice) => void }) {
  const [all, setAll] = useState<Voice[] | null>(null), [wait, setWait] = useState('');
  useEffect(() => { if (!open) return hush(); const look = () => { void allVoices(true).then(setAll); }; look(); const sub = AppState.addEventListener('change', st => { if (st === 'active') look(); }); const t = wait ? setInterval(look, 4000) : undefined; return () => { sub.remove(); clearInterval(t); }; }, [open, wait]);
  useEffect(() => { if (wait && all?.some(v => v.id === wait && !v.later)) { setWait(''); if (value.id === wait) use(value); } }, [all, wait]); // preuzet je, pa se odmah čuje
  const mine = named(voicesFor(all ?? [])), auto = pickVoice(all ?? []), best = mine.find(q => q.v.id === auto?.id)?.name, known = mine.some(q => q.v.id === value.id && !q.v.later);
  const use = (v: VoiceChoice) => { set(v); setVoice(v); void say(tr('Zdravo! Ovako ću ti čitati pregled dana i odgovore.')).then(ok => { if (!ok) toast(tr('Ovaj glas trenutno ne radi. Izaberi drugi.')); }); };
  const get = (v: Voice) => { set({ ...value, id: v.id }); setVoice({ ...value, id: v.id }); setWait(v.id); void fetchVoice(v.id).then(ok => { if (!ok) { setWait(''); toast(tr('Glas nije preuzet. Proveri internet, pa pokušaj ponovo.')); } }); };
  const about = (v: Voice) => [v.quality >= 500 ? tr('Vrlo prirodan') : v.quality >= 400 ? tr('Prirodan') : tr('Osnovni'), v.id === wait ? tr('preuzima se') : v.later ? tr('dodirni da ga preuzmeš') : v.net ? tr('treba mu internet') : tr('radi bez interneta')].join(', ');
  const row = (id: string, name: string, sub: string, on: boolean, press = () => use({ ...value, id })) => (
    <Pressable key={id || 'sam'} style={x.row} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={press}><Icon name="zvuk" color={on ? C.accent : C.soft} />
      <View style={{ flex: 1 }}><Text style={f.text}>{name}</Text>{!!sub && <Text style={x.sub}>{sub}</Text>}</View><View style={[x.radio, on && { borderColor: C.accent, borderWidth: 7 }]} /></Pressable>);
  return (
    <Page open={open} close={close} title={tr('Glas')}>
      <Text style={f.note}>{tr('Dodirni glas da ga čuješ. Ovim glasom ti asistent odgovara i čita pregled dana.')}</Text>
      {!all ? <ActivityIndicator color={C.accent} style={{ marginTop: 18, alignSelf: 'flex-start' }} /> : !mine.length ? <Text style={f.text}>{tr('Telefon nema glas za ovaj jezik.')}</Text>
        : <>{row('', tr('Najbolji na telefonu'), best ?? tr('Još nijedan nije preuzet'), !known)}{mine.slice(0, 12).map(({ v, name }) => row(v.id, name, about(v), known && value.id === v.id, v.later ? () => get(v) : undefined))}</>}
      {mine.some(q => q.v.net) && <Text style={f.note}>{tr('Uz glas kome treba internet, tekst koji se čita ide firmi koja je napravila glas, najčešće Google-u.')}</Text>}
      <Text style={f.h}>{tr('Brzina')}</Text>
      <View style={x.chips} accessibilityRole="tablist">{RATES.map(([rate, name]) => <Chip key={rate} label={tr(name)} on={value.rate === rate} onPress={() => use({ ...value, rate })} />)}</View>
      {voiceSettingsSupported && <><Text style={f.h}>{tr('Još glasova')}</Text><Text style={f.note}>{tr('Glasovi se besplatno preuzimaju u podešavanjima telefona. Izaberi „Google“, pa zupčanik, pa „Instaliraj glasovne podatke“.')}</Text>
        <View style={f.row}><Btn label={tr('Otvori podešavanja glasa')} onPress={() => { if (!voiceSettings()) toast(tr('Podešavanja nisu otvorena. Potraži „Tekst u govor“ u podešavanjima telefona.')); }} /></View></>}
    </Page>);
}
const x = sheet(() => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64 }, sub: { fontFamily: F.body, fontSize: 14, color: C.soft }, radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: C.soft }, chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
}));
