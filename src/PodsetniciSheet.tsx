// Provera da li podsetnici i widgeti zaista rade. Najčešća žalba na slične aplikacije je da ućute, a niko ne kaže zašto.
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Linking, Text, View } from 'react-native';
import { addDays, dayKey, hhmm } from './brief';
import { dayMonth, daysTo, inDays } from './dates';
import { Icon } from './icons';
import { askNotify, notifyAllowed, pending, type Pending, testNotify } from './notify';
import { Btn, f, Page } from './Page';
import type { Settings } from './store';
import { exactSettings, reminderState } from './telefon';
import { C, F, sheet } from './theme';
import { toast } from './toast';
import { Chip, Lime, Toggle } from './ui';
import { low, tr } from './i18n';

export function PodsetniciSheet({ open, close, value, set, again }: { /** Zakazuje sve ponovo, kad se dozvola promeni. */ again: () => void; open: boolean; close: () => void; value: Settings; set: (f: (s: Settings) => Settings) => void }) {
  const [allowed, setAllowed] = useState<boolean | null>(null), [phone, setPhone] = useState(reminderState), [wait, setWait] = useState<Pending | null>(null), [help, setHelp] = useState(false);
  const was = useRef(phone?.exact);
  const look = useCallback(() => { const p = reminderState(); setPhone(p); if (p?.exact !== was.current) { was.current = p?.exact; again(); } notifyAllowed().then(setAllowed, () => setAllowed(false)); pending().then(setWait, () => setWait(null)); }, []);
  useEffect(() => { if (!open) return; look(); const sub = AppState.addEventListener('change', st => { if (st === 'active') look(); }); return () => sub.remove(); }, [open, value.notify]);
  const settings = () => { Linking.openSettings().catch(() => {}); };
  const turnOn = async () => { const ok = await askNotify().catch(() => false); if (ok) set(s => ({ ...s, notify: true })); else settings(); look(); };
  const tell = (k: keyof Settings['tell'], v: boolean) => set(s => ({ ...s, tell: { ...s.tell, [k]: v } }));
  const line = (ok: boolean, name: string, text: string, fix?: () => void) => (
    <View style={x.line}><View style={[x.dot, !ok && { backgroundColor: C.red }]}><Icon name={ok ? 'kvaka' : 'opasnost'} color={ok ? C.ink : C.ground} size={20} /></View>
      <View style={{ flex: 1 }}><Text style={f.text}>{name}</Text><Text style={x.sub}>{text}</Text></View>{!ok && fix && <Btn label={tr('Popravi')} onPress={fix} />}</View>);
  const on = value.notify && allowed === true, next = wait?.next, rest = !!value.predah && value.predah >= dayKey(new Date());
  return (
    <Page open={open} close={close} title={tr('Podsetnici')}>
      <Text style={f.note}>{tr('Ovde vidiš da li podsetnici i widgeti zaista rade na ovom telefonu.')}</Text>
      {allowed !== null && line(on, tr('Obaveštenja'), on ? tr('Uključena su.') : tr('Isključena su, pa podsetnici ne stižu.'), () => { void turnOn(); })}
      {phone && line(phone.exact, tr('Tačno u minut'), phone.exact ? tr('Podsetnik stiže u zakazano vreme.') : tr('Telefon sme da ga pomeri za više minuta.'), () => { if (!exactSettings()) settings(); })}
      {phone && line(phone.awake, tr('Baterija'), phone.awake ? tr('Štednja baterije ne gasi Pregled.') : tr('Telefon sme da uspava Pregled, pa podsetnici i widgeti kasne.'), () => setHelp(true))}
      {phone && !phone.awake && help && <View style={x.help}><Text style={f.note}>{tr('Dodirni dugme, pa „Baterija“, i izaberi „Neograničeno“. Na Samsungu proveri i da Pregled nije među uspavanim aplikacijama.')}</Text><View style={f.row}><Lime label={tr('Otvori podešavanja')} onPress={settings} /></View></View>}
      {on && <Text style={[f.note, { marginTop: 18 }]}>{next ? tr`Sledeće: ${next.title}, ${low(inDays(daysTo(dayKey(new Date(next.at)), new Date())))}${daysTo(dayKey(new Date(next.at)), new Date()) > 1 ? ` (${dayMonth(dayKey(new Date(next.at)))})` : ''} u ${hhmm(next.at)}. Ukupno zakazano: ${wait!.count}.` : tr('Trenutno nijedan podsetnik nije zakazan.')}</Text>}
      {on && <View style={f.row}><Lime label={tr('Pošalji probni podsetnik')} onPress={() => { testNotify().then(() => toast(tr('Stiže za 10 sekundi. Zaključaj ekran i sačekaj.')), () => toast(tr('Obaveštenja nisu uključena. Pokušaj ponovo.'))); }} /></View>}
      {value.notify && <><Text style={f.h}>{tr('Predah')}</Text>
        <Text style={f.note}>{rest ? tr`Podsetnici ćute. Poslednji tih dan: ${dayMonth(value.predah!)}. Obaveze sa vremenom i opasno vreme i dalje stižu.` : tr('Za odmor i mirne dane: ćuti sve osim obaveza sa vremenom i opasnog vremena.')}</Text>
        <View style={x.wrap}>{([[0, 'Danas'], [2, '3 dana'], [6, '7 dana'], [13, '14 dana']] as const).map(([n, l]) => { const k = dayKey(addDays(new Date(), n)), on = rest && value.predah === k; return <Chip key={n} raised label={tr(l)} on={on} onPress={() => set(s => ({ ...s, predah: on ? undefined : k }))} />; })}{rest && <Chip raised label={tr('Prekini predah')} on={false} onPress={() => set(s => ({ ...s, predah: undefined }))} />}</View>
        <Text style={f.h}>{tr('Dugme za odlaganje')}</Text>
        <Text style={f.note}>{tr('Koliko da sačeka podsetnik kad ga odložiš iz obaveštenja.')}</Text>
        <View style={x.wrap}>{[5, 10, 15, 30, 60].map(m => <Chip key={m} raised label={m === 60 ? '1 h' : `${m} min`} on={(value.odlozi ?? 10) === m} onPress={() => set(s => ({ ...s, odlozi: m === 10 ? undefined : m }))} />)}</View>
        <Text style={f.h}>{tr('Javi mi i za')}</Text>
        <View style={f.between}><Text style={f.text}>{tr('Račune i pretplate')}</Text><Toggle label={tr('Račune i pretplate')} value={value.tell.racuni} onChange={v => tell('racuni', v)} /></View>
        <View style={f.between}><Text style={f.text}>{tr('Rođendane i datume')}</Text><Toggle label={tr('Rođendane i datume')} value={value.tell.datumi} onChange={v => tell('datumi', v)} /></View>
        {([['rok', 'Krajnje rokove'], ['navike', 'Navike'], ['rutine', 'Rutine'], ['poslednji', 'Poslednji put'], ['auto', 'Auto'], ['garancije', 'Garancije'], ['dokumenta', 'Dokumenta'], ['ljubimci', 'Ljubimci'], ['biljke', 'Biljke'], ['krug', 'Ostani u kontaktu'], ['pozajmljeno', 'Pozajmljeno'], ['ostava', 'Ostava'], ['ocene', 'Ocene i ispiti'], ['pismo', 'Pismo sebi'], ['putovanja', 'Putovanja'], ['pokloni', 'Pokloni']] as const).map(([k, l]) => <View key={k} style={f.between}><Text style={f.text}>{tr(l)}</Text><Toggle label={tr(l)} value={value.tell[k] !== false} onChange={v => tell(k, v)} /></View>)}
        {value.cards.niz && <View style={f.between}><Text style={f.text}>{tr('Niz koji ističe')}</Text><Toggle label={tr('Niz koji ističe')} value={value.tell.niz} onChange={v => tell('niz', v)} /></View>}
        <View style={f.between}><Text style={f.text}>{tr('Opasno vreme')}</Text><Toggle label={tr('Opasno vreme')} value={value.cards.upozorenje} onChange={v => set(s => ({ ...s, cards: { ...s.cards, upozorenje: v } }))} /></View>
        <Text style={f.note}>{tr('Kad se više podsetnika poklopi, stižu kao jedno obaveštenje.')}</Text></>}
    </Page>);
}
const x = sheet(() => ({
  line: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72, paddingVertical: 8 }, dot: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.lime, alignItems: 'center', justifyContent: 'center' },
  sub: { fontFamily: F.body, fontSize: 14, lineHeight: 19, color: C.soft }, help: { paddingLeft: 52 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
}));
