// Šta AI zna o korisniku i koji AI odgovara.
import { useState } from 'react';
import { Platform, Switch, Text, TextInput, View } from 'react-native';
import { MAX_ABOUT, MAX_MEMORY } from './etcode/core/personal';
import { PROVIDER_IDS, PROVIDERS } from './etcode/core/providers/index';
import { connectPhone, describe, forget, removeKey, updateSettings, useStore } from './etcode/state/store';
import { f, Page } from './Page';
import { Pressable } from './press';
import type { Settings } from './store';
import { C } from './theme';
import { AddBar, Chip, Lime, s } from './ui';
import { tr } from './i18n';

/** Uključuje Gemini Nano jednim dodirom i pokazuje koliko je preuzeto. */
export function PhoneButton() {
  const [busy, setBusy] = useState(false), [msg, setMsg] = useState('');
  const go = () => {
    if (busy) return;
    setBusy(true); setMsg(tr('Pripremam AI na telefonu.'));
    connectPhone((done, total) => { if (total > 0) setMsg(tr`Preuzimam: ${Math.min(100, Math.round((done / total) * 100))}%`); }).then(() => setMsg(''), e => setMsg(describe(e))).finally(() => setBusy(false));
  };
  return <><View style={f.row}><Lime label={tr('Uključi AI na telefonu')} onPress={go} /></View>{!!msg && <Text style={f.note} accessibilityLiveRegion="polite">{msg}</Text>}</>;
}

export function PersonalSheet({ open, close, value, set, account, signedIn }: { open: boolean; close: () => void; value: Settings; set: (f: (s: Settings) => Settings) => void; account: () => void; signedIn: boolean }) {
  const st = useStore(v => v.settings), keys = useStore(v => v.keys), phone = useStore(v => v.phone), have = PROVIDER_IDS.filter(id => keys[id]);
  const sw = (v: boolean, on: (v: boolean) => void, label: string) => <View style={f.between}><Text style={f.text}>{label}</Text><Switch accessibilityLabel={label} value={v} onValueChange={on} trackColor={{ true: C.lime, false: C.line }} thumbColor={v ? C.text : C.soft} {...(Platform.OS === 'web' ? { activeThumbColor: C.text } : {})} /></View>;
  return (
    <Page open={open} close={close} title={tr('Tvoj AI')}>
      <Text style={f.text}>{signedIn ? tr('Što više zna o tebi, to su predlozi korisniji. Beleške su uz tvoj nalog, drugi korisnici ih ne vide, i idu AI-ju koji odgovara.') : tr('Što više zna o tebi, to su predlozi korisniji. Sve se čuva na ovom telefonu i ide samo AI-ju koji odgovara.')}</Text>
      <Text style={f.label}>{tr('Kako da te oslovljavam')}</Text>
      <TextInput style={f.input} value={value.name} onChangeText={name => set(v => ({ ...v, name }))} placeholder={tr('Ime')} placeholderTextColor={C.soft} maxLength={24} accessibilityLabel={tr('Ime')} />
      <Text style={f.label}>{tr('O tebi')}</Text>
      <TextInput style={[f.input, { height: 128, paddingTop: 14, textAlignVertical: 'top' }]} multiline value={st.about} onChangeText={about => updateSettings({ about })} maxLength={MAX_ABOUT} placeholder={tr('Čime se baviš, šta te zanima, šta treniraš i kakve savete voliš.')} placeholderTextColor={C.soft} accessibilityLabel={tr('O tebi')} />

      <Text style={[f.label, { marginTop: 26 }]}>{tr('Šta pamti')}</Text>
      <AddBar label={tr('Nova stavka')} hint={tr('Na primer: utorkom treniram')} onAdd={t => { const item = t.trim().slice(0, 300); if (item) updateSettings({ memory: [...st.memory.filter(m => m !== item), item].slice(-MAX_MEMORY) }); return !!item; }} />
      {st.memory.map(m => <View key={m} style={f.between}><Text style={f.text}>{m}</Text><Pressable style={s.hit} accessibilityRole="button" accessibilityLabel={tr`Obriši: ${m}`} onPress={() => forget(m)}><Text style={s.sub}>{tr('Obriši')}</Text></Pressable></View>)}

      <Text style={f.h}>{tr('Šta sme')}</Text>
      {sw(st.day || st.provider === 'phone', day => updateSettings({ day }), tr('Da zna moj dan'))}
      <Text style={[f.note, { marginTop: 0 }]}>{st.provider === 'phone' ? tr('AI na telefonu radi bez interneta, pa podaci ne napuštaju telefon.') : tr('Vreme, kalendar i obaveze za danas i sutra idu AI-ju uz pitanje. Pregled ih ne čuva na serveru.')}</Text>
      {sw(value.aiAuto, aiAuto => set(v => ({ ...v, aiAuto })), tr('Da sam pravi predloge'))}
      <Text style={[f.note, { marginTop: 0 }]}>{tr('Rezime dana, savet uz vreme, plan obaveza i vesti za tebe spremni su kad otvoriš karticu.')}</Text>

      <Text style={f.h}>{tr('Koji AI odgovara')}</Text>
      {have.length > 0 && <View style={f.row} accessibilityRole="tablist">{have.map(id => <Chip key={id} label={id === 'phone' ? tr('Na telefonu') : id === 'ollama' ? tr('Moj računar') : PROVIDERS[id].label} on={st.provider === id} onPress={() => updateSettings({ provider: id })} />)}</View>}
      {!signedIn && <><Text style={f.note}>{tr('Pregled AI je uz nalog i ne traži ključ.')}</Text><View style={f.row}><Lime label={tr('Prijavi se')} onPress={account} /></View></>}
      {keys.phone ? <Pressable style={f.link} accessibilityRole="button" onPress={() => { void removeKey('phone'); }}><Text style={f.btnText}>{tr('Isključi AI na telefonu')}</Text></Pressable> : phone !== 'none' && <><Text style={f.note}>{tr('Tvoj telefon ima i svoj AI. Besplatan je i radi bez interneta, najbolje za kratka pitanja.')}</Text><PhoneButton /></>}
    </Page>);
}
