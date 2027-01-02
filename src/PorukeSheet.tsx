// Dogovori iz poruka i mejlova: uključivanje, objašnjenje i kartice u pregledu.
import { useEffect, useRef, useState } from 'react';
import { AppState, Linking, Platform, Text, View } from 'react-native';
import type { Ping } from './dogovor';
import { Icon } from './icons';
import { askNotify } from './notify';
import { Btn, f, Page } from './Page';
import { drain, type Offer, whenText } from './poruke';
import { Pressable } from './press';
import type { Settings } from './store';
import { notesAllowed, notesInfo, notesSettings, notesSupported, notesTurn } from './telefon';
import { C, sheet } from './theme';
import { Card, Heading, Lime, s, Toggle } from './ui';
import { tr } from './i18n';

export function PorukeSheet({ open, close, value, set }: { open: boolean; close: () => void; value: Settings; set: (f: (s: Settings) => Settings) => void }) {
  const [allowed, setAllowed] = useState(notesAllowed), [went, setWent] = useState(false), want = useRef(false);
  useEffect(() => { if (!open) return; const look = () => { const ok = notesAllowed(); setAllowed(ok); if (ok && want.current) { want.current = false; void start(); } }; look(); const sub = AppState.addEventListener('change', st => { if (st === 'active') look(); }); return () => sub.remove(); }, [open]);
  const start = async () => { notesTurn(true, value.banka); const ok = await askNotify().catch(() => false); set(v => ({ ...v, poruke: true, notify: ok || v.notify })); };
  const turn = (on: boolean) => { if (!on) { want.current = false; notesTurn(false, value.banka); set(v => ({ ...v, poruke: false })); } else if (notesAllowed()) void start(); else { want.current = true; setWent(true); notesSettings(); } };
  const on = value.poruke && allowed;
  return (
    <Page open={open} close={close} title={tr('Dogovori iz poruka')}>
      <Text style={f.text}>{tr('Kad ti neko napiše „večera kod mene u 12“, Pregled to sam upiše u raspored i podseti te sat ranije. Čita nove poruke i mejlove iz obaveštenja: WhatsApp, Viber, Messenger, Instagram, Telegram, SMS, Gmail, Outlook i druge.')}</Text>
      {!notesSupported ? <Text style={f.note}>{Platform.OS === 'ios' ? tr('iPhone ne dozvoljava aplikacijama da čitaju poruke i obaveštenja drugih aplikacija. Ovo radi samo na Androidu.') : tr('Ovo radi samo u instaliranoj aplikaciji na Androidu.')}</Text> : <>
        <View style={[f.between, { marginTop: 18 }]}><Text style={f.text}>{tr('Upisuj dogovore iz poruka')}</Text><Toggle label={tr('Upisuj dogovore iz poruka')} value={on} onChange={turn} /></View>
        {on ? <Text style={f.note}>{tr('Uključeno. Jasan dogovor se upiše sam, a nesiguran čeka tvoju potvrdu u pregledu.')}</Text>
          : went && !allowed ? <><Text style={f.note}>{tr('U Android podešavanjima koja su se otvorila uključi „Pregled“, pa se vrati ovde.')}</Text>
            <Text style={f.note}>{tr('Ako Android kaže da je podešavanje ograničeno: otvori podatke o aplikaciji, dodirni tri tačke gore desno, izaberi „Dozvoli ograničena podešavanja“, pa pokušaj ponovo.')}</Text>
            <View style={f.row}><Btn label={tr('Otvori podatke o aplikaciji')} onPress={() => { notesInfo(); }} /><Btn label={tr('Pokušaj ponovo')} onPress={() => { want.current = true; notesSettings(); }} /></View></> : null}
        <Text style={f.h}>{tr('Šta se čita')}</Text>
        <Text style={f.note}>{tr('Android daje pristup svim obaveštenjima, a Pregled gleda samo poruke, mejlove, propuštene pozive i pošiljke. Sve se obradi na telefonu. Tekst poruka se ne šalje nikome i ne čuva, ostaje samo ono što vidiš u rasporedu.')}</Text>
        <Text style={f.note}>{tr('Vidi samo poruke za koje stigne obaveštenje. Utišani razgovori i oni koje već čitaš se ne vide.')}</Text></>}
    </Page>);
}

const Line = ({ icon, title, text }: { icon: 'obaveze' | 'mejl' | 'telefon' | 'paket'; title: string; text: string }) => (
  <View style={x.line}><View style={x.dot}><Icon name={icon} color={C.ink} size={22} /></View><View style={{ flex: 1 }}><Text style={s.title}>{title}</Text>{!!text && <Text style={s.text}>{text}</Text>}</View></View>);
const No = ({ label, onPress }: { label: string; onPress: () => void }) => <Pressable onPress={onPress} style={x.no} accessibilityRole="button"><Text style={s.link}>{label}</Text></Pressable>;

/** Predlozi iz poruka, propušteni pozivi i pošiljke. */
export function PorukeCard({ offers, pings, take, skip, call, drop }: { offers: Offer[]; pings: Ping[]; take: (o: Offer) => void; skip: (o: Offer) => void; call: (p: Ping) => void; drop: (p: Ping) => void }) {
  if (!offers.length && !pings.length) return null;
  return (
    <View><Heading title={tr('Iz poruka')} />
      {offers.slice(0, 3).map(o => <Card key={o.id}><Line icon="obaveze" title={o.title} text={[whenText(o), o.note].filter(Boolean).join(', ')} />
        <View style={x.buttons}><Lime label={tr('Dodaj')} onPress={() => take(o)} /><No label={tr('Odbaci')} onPress={() => skip(o)} /></View></Card>)}
      {pings.slice(0, 3).map(p => <Card key={p.id}><Line icon={p.kind === 'poziv' ? 'telefon' : 'paket'} title={p.kind === 'poziv' ? tr`Propušten poziv: ${p.from}` : tr('Pošiljka')} text={p.kind === 'poziv' ? '' : `${p.text} (${p.from})`} />
        <View style={x.buttons}>{p.kind === 'poziv' && <Lime label={tr('Podseti me da uzvratim')} onPress={() => call(p)} />}<No label={tr('Skloni')} onPress={() => drop(p)} /></View></Card>)}
    </View>);
}
/** Novo iz obaveštenja, dok je aplikacija otvorena. `bank` su plaćanja za troškove, uz Pro. */
export const useNewNotes = (ready: boolean, on: boolean, bank: boolean) => useEffect(() => { if (!ready || !notesSupported) return; notesTurn(on, bank); if (!on && !bank) return; const go = () => { drain().catch(e => console.warn('Poruke', e instanceof Error ? e.message : e)); }; go(); const sub = AppState.addEventListener('change', st => { if (st === 'active') go(); }); return () => sub.remove(); }, [ready, on, bank]);
export const openMap = (url: string) => { if (url.startsWith('https://www.google.com/maps/')) Linking.openURL(url).catch(() => {}); };

const x = sheet(() => ({
  line: { flexDirection: 'row', alignItems: 'center', gap: 14 }, dot: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.lime, alignItems: 'center', justifyContent: 'center' },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 12 }, no: { height: 46, paddingHorizontal: 16, justifyContent: 'center' },
}));
