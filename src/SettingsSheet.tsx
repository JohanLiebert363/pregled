import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, Platform, ScrollView, Text, View } from 'react-native';
import { TextInput } from './TextInput';
import { backTo } from './Page';
import { Modal } from './Modal';
import { Pressable } from './press';
import { SafeAreaView } from 'react-native-safe-area-context';
import { type Backup, summary } from './backup';
import { applyBackup, backupSupported, openBackup, saveBackup } from './backupFile';
import { dayKey, pad } from './brief';
import { makeMain } from './city';
import { dayMonth } from './dates';
import { usePlaces } from './usePlaces';
import { calendarSupported, myPlace, Place, SourceId, SOURCES } from './data';
import { Icon } from './icons';
import { LookSettings } from './LookSettings';
import { askNotify } from './notify';
import { useInbox } from './posta';
import { alarmSupported } from './phone';
import { type Settings, withLang } from './store';
import { addTile, canAddTile, barDeveloper, barSettings, barState, barSupported, mailSupported } from './telefon';
import { Chip, Toggle } from './ui';
import { widgetSupported } from './widget';
import { C, F, Slot, sheet } from './theme';
import { LANGS, plural, tr } from './i18n';

const SLOTS: [Slot, string][] = [['jutro', 'Jutro'], ['dan', 'Dan'], ['vece', 'Veče']];
const shift = (t: string, by: number) => { const [h, m] = t.split(':').map(Number), x = (h * 60 + m + by + 1440) % 1440; return `${pad(Math.floor(x / 60))}:${pad(x % 60)}`; };

export function SettingsSheet({ open, close, value, set, calendarOn, connectCalendar, email, show, health }: {
  email: string; show: (w: 'nalog' | 'planovi' | 'licno' | 'privatnost' | 'zdravlje' | 'poruke' | 'sadrzaj' | 'podsetnici' | 'glas' | 'posta') => void; /** Telefon ume da deli korake i san. */ health: boolean;
  open: boolean; close: () => void; value: Settings; set: (f: (s: Settings) => Settings) => void; calendarOn: boolean; connectCalendar: () => void;
}) {
  const box = useInbox().email;
  const city = usePlaces();
  const [busy, setBusy] = useState(false), [msg, setMsg] = useState(''), [locked, setLocked] = useState(false);
  const [copy, setCopy] = useState<Backup | null>(null), [copyMsg, setCopyMsg] = useState(''), [tileMsg, setTileMsg] = useState('');
  // Potvrda i poruka o kopiji ispadnu ispod ivice ekrana, pa se dokliže do njih.
  const list = useRef<ComponentRef<typeof ScrollView>>(null), copyY = useRef(0);
  useEffect(() => { if (!copy && !copyMsg) return; const t = setTimeout(() => list.current?.scrollTo({ y: copyY.current - 20 }), 200); return () => clearTimeout(t); }, [copy, copyMsg]);
  const [bar, setBar] = useState(barState);
  useEffect(() => { if (!open) return; setBar(barState()); const sub = AppState.addEventListener('change', st => { if (st === 'active') setBar(barState()); }); return () => sub.remove(); }, [open]);
  const patch = (p: Partial<Settings>) => set(s => ({ ...s, ...p }));
  const run = async (f: () => Promise<void>, fail: string) => { setBusy(true); setMsg(''); try { await f(); } catch { setMsg(fail); } setBusy(false); };
  const pick = (p: Place, prati = false) => { set(s => ({ ...s, prati, pitaj: { ...s.pitaj, mesto: false }, ...makeMain({ name: p.name, lat: p.lat, lon: p.lon }, s.place, s.places), places: s.places.filter(q => `${q.lat},${q.lon}` !== `${p.lat},${p.lon}`) })); city.reset(); };
  const sw = (v: boolean, f: (v: boolean) => void, label: string) => <Toggle label={label} value={v} onChange={f} />;

  return (
    <Modal visible={open} animationType="slide" onRequestClose={backTo(close)}>
      <SafeAreaView style={s.page}>
        <View style={s.top}><Text style={s.title}>{tr('Podešavanja')}</Text>
          <Pressable onPress={close} style={s.btn} accessibilityRole="button"><Text style={s.btnText}>{tr('Gotovo')}</Text></Pressable></View>
        <ScrollView ref={list} automaticallyAdjustKeyboardInsets contentContainerStyle={{ padding: 20, paddingBottom: 60 }} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
          {([['nalog', tr('Nalog'), email || tr('Prijavi se za Pregled AI')], ['licno', tr('Tvoj AI'), tr('Šta zna o tebi i šta sme')], ['planovi', tr('Planovi'), 'Free, Pro, Business'], ['sadrzaj', tr('Sadržaj pregleda'), tr('Šta se prikazuje: vreme, putovanja, ljudi, muzika i još')], ['poruke', tr('Dogovori iz poruka'), value.poruke ? tr('Uključeno') : tr('Poruke i mejlovi sami u raspored')], ...(mailSupported ? [['posta', tr('Mejl'), box ? box : tr('AI sam čita nove mejlove')] as const] : []), ['glas', tr('Glas'), tr('Kako asistent zvuči')], ['privatnost', tr('Privatnost'), tr('Koji podaci idu gde')], ...(health ? [['zdravlje', tr('Zdravlje'), tr('Koraci, san i dnevni cilj')] as const] : [])] as const).map(([k, name, sub]) => (
            <Pressable key={k} style={s.between} accessibilityRole="button" onPress={() => show(k)}><View style={{ flexShrink: 1 }}><Text style={s.text}>{name}</Text><Text style={s.sub} numberOfLines={1}>{sub}</Text></View><Icon name="strelica" size={18} /></Pressable>))}
          <Text style={s.label}>{tr('Kako da te oslovljavam')}</Text>
          <TextInput style={s.input} value={value.name} onChangeText={name => patch({ name })} placeholder={tr('Ime')} placeholderTextColor={C.soft} maxLength={24} />

          <Text style={s.label}>{tr`Mesto za prognozu: ${value.place.name}`}</Text>
          <View style={s.row}>
            <TextInput style={[s.input, { flex: 1 }]} value={city.q} onChangeText={city.setQ} placeholder={tr('Upiši grad')} placeholderTextColor={C.soft} returnKeyType="search"
              onSubmitEditing={city.search} />
            <Pressable style={s.btn} accessibilityRole="button" onPress={() => run(async () => { const p = await myPlace(); p ? pick(p, true) : setMsg(tr('Lokacija nije dozvoljena. Upiši grad ručno.')); }, tr('Lokacija nije pronađena. Uključi GPS ili upiši grad.'))}>
              <Text style={s.btnText}>{tr('Lociraj me')}</Text></Pressable>
          </View>
          {(busy || city.busy) && <ActivityIndicator color={C.accent} style={{ marginTop: 12 }} />}
          {!!(msg || city.msg) && <Text style={s.note}>{msg || city.msg}</Text>}
          {city.found?.map(p => <Pressable key={`${p.lat},${p.lon}`} style={s.result} onPress={() => pick(p)}><Text style={s.text}>{p.name}</Text><Text style={s.sub}>{p.region}</Text></Pressable>)}

          <View style={[s.between, { marginTop: 14 }]}><Text style={[s.text, { flexShrink: 1 }]}>{tr('Sam prati grad u kom sam')}</Text>
            {sw(value.prati, v => { if (!v) patch({ prati: false }); else run(async () => { const p = await myPlace(); p ? pick(p, true) : setMsg(tr('Lokacija nije dozvoljena. Upiši grad ručno.')); }, tr('Lokacija nije pronađena. Uključi GPS ili upiši grad.')); }, tr('Sam prati grad u kom sam'))}</View>

          <Text style={[s.h, { marginTop: 32 }]}>{tr('Jezik')}</Text>
          <View style={[s.row, { flexWrap: 'wrap', marginTop: 12 }]} accessibilityRole="tablist">{LANGS.map(([k, name]) => <Chip key={k} label={name} on={value.lang === k} onPress={() => patch(withLang(value, k))} />)}</View>
          {value.lang !== 'sr' && <Text style={s.note}>{tr('Etcode je na engleskom, a imena widgeta u spisku telefona ostaju na srpskom.')}</Text>}

          <LookSettings value={value} set={set} widgets={widgetSupported} />

          <View style={[s.between, { marginTop: 32 }]}><Text style={s.h}>{tr('Obaveštenja')}</Text>
            {sw(value.notify, v => { if (!v) patch({ notify: false }); else run(async () => { const ok = await askNotify(); patch({ notify: ok }); if (!ok) setMsg(tr('Dozvoli obaveštenja za Pregled u podešavanjima telefona.')); }, tr('Obaveštenja nisu uključena. Pokušaj ponovo.')); }, tr('Obaveštenja'))}</View>
          {value.notify && SLOTS.map(([k, n]) => [k, tr(n)] as const).map(([k, name]) => (
            <View key={k} style={s.between}><Text style={s.text}>{name}</Text>
              <View style={s.row}>
                <Pressable style={s.step} accessibilityLabel={tr`${name}, ranije`} onPress={() => patch({ times: { ...value.times, [k]: shift(value.times[k], -15) } })}><Text style={s.btnText}>−</Text></Pressable>
                <Text style={s.time}>{value.times[k]}</Text>
                <Pressable style={s.step} accessibilityLabel={tr`${name}, kasnije`} onPress={() => patch({ times: { ...value.times, [k]: shift(value.times[k], 15) } })}><Text style={s.btnText}>+</Text></Pressable>
                {sw(value.on[k], v => patch({ on: { ...value.on, [k]: v } }), name)}
              </View></View>))}

          <Pressable style={s.between} accessibilityRole="button" onPress={() => show('podsetnici')}><View style={{ flexShrink: 1 }}><Text style={s.text}>{tr('Da li podsetnici stižu')}</Text><Text style={s.sub}>{tr('Provera, proba i o čemu da te obavesti')}</Text></View><Icon name="strelica" size={18} /></Pressable>
          <View style={[s.between, { marginTop: 12 }]}><View style={{ flexShrink: 1, paddingRight: 12 }}><Text style={s.text}>{tr('Pročitaj mi jutarnji pregled')}</Text><Text style={s.sub}>{tr('Naglas, kad prvi put otvoriš aplikaciju ujutru')}</Text></View>{sw(value.jutroGlas, v => patch({ jutroGlas: v }), tr('Pročitaj mi jutarnji pregled'))}</View>

          {barSupported && bar && <>
            <View style={[s.between, { marginTop: 24 }]}><Text style={[s.h, { flexShrink: 1 }]}>{tr('Traka na zaključanom ekranu')}</Text>
              {sw(value.bar && bar.notes, v => { if (!v) patch({ bar: false }); else run(async () => { const ok = await askNotify(); patch({ bar: ok }); setBar(barState()); if (!ok) setMsg(tr('Dozvoli obaveštenja za Pregled u podešavanjima telefona.')); }, tr('Traka nije uključena. Pokušaj ponovo.')); }, tr('Traka na zaključanom ekranu'))}</View>
            <Text style={s.note}>{tr('Temperatura, vreme i sledeća obaveza na dnu zaključanog ekrana, uz dugmad za obaveze i AI. Ako je skloniš prstom, vraća se u sledećem delu dana.')}</Text>
            {value.bar && bar.notes && bar.samsung && <><Text style={s.note}>{tr('Da bi temperatura bila u Now Bar-u, Samsung traži One UI 8 ili noviji i jedno podešavanje: u Developer options uključi „Live notifications for all apps“. Bez toga je običan red među obaveštenjima, a temperatura piše pored sata.')}</Text>
              <Pressable style={[s.btn, { marginTop: 12, alignSelf: 'flex-start' }]} accessibilityRole="button" onPress={() => setLocked(!barDeveloper())}><Text style={s.btnText}>{tr('Otvori Developer options')}</Text></Pressable>
              {locked && <Text style={s.note}>{tr('Developer options još nisu otključane. Otvori „Software information“, sedam puta dodirni „Build number“, pa se vrati ovde.')}</Text>}</>}
            {value.bar && bar.notes && bar.sdk >= 36 && !bar.live && <Pressable style={[s.btn, { marginTop: 12, alignSelf: 'flex-start' }]} accessibilityRole="button" onPress={barSettings}><Text style={s.btnText}>{tr('Dozvoli obaveštenja uživo')}</Text></Pressable>}
          </>}

          <View style={[s.between, { marginTop: 24 }]}><Text style={s.h}>{tr('Kalendar')}</Text>
            {calendarOn ? <Text style={s.sub}>{tr('Povezan')}</Text> : calendarSupported && <Pressable style={s.btn} onPress={connectCalendar}><Text style={s.btnText}>{tr('Poveži')}</Text></Pressable>}</View>
          {!calendarSupported && !calendarOn && <Text style={s.note}>{tr('Kalendar radi u instaliranoj aplikaciji, ne u Expo Go.')}</Text>}


          {alarmSupported && value.cards.alarm && <View style={s.between}><Text style={[s.text, { flexShrink: 1 }]}>{tr('Alarm pre prve obaveze')}</Text><View style={s.row}>
            <Pressable style={s.step} accessibilityLabel={tr('Kraće')} onPress={() => patch({ lead: Math.max(15, value.lead - 15) })}><Text style={s.btnText}>−</Text></Pressable>
            <Text style={[s.time, { width: 68 }]}>{value.lead} min</Text>
            <Pressable style={s.step} accessibilityLabel={tr('Duže')} onPress={() => patch({ lead: Math.min(240, value.lead + 15) })}><Text style={s.btnText}>+</Text></Pressable></View></View>}

          {Platform.OS === 'android' && <><Text style={[s.h, { marginTop: 32 }]}>{tr('Brz upis')}</Text>
            <Text style={s.note}>{canAddTile() ? tr('Pločica u brzim podešavanjima otvara upis obaveze. Drži ikonu aplikacije za prečice, a označen tekst pošalji preko „Dodaj u Pregled”.') : tr('Kad urediš brza podešavanja, tu je i pločica Nova obaveza. Drži ikonu aplikacije za prečice, a označen tekst pošalji preko „Dodaj u Pregled”.')}</Text>
            {canAddTile() && <View style={[s.row, { marginTop: 12 }]}><Pressable style={s.btn} accessibilityRole="button" onPress={() => setTileMsg(addTile() ? '' : tr('Pločica nije dodata. Pokušaj ponovo.'))}><Text style={s.btnText}>{tr('Dodaj pločicu')}</Text></Pressable></View>}{!!tileMsg && <Text style={s.note}>{tileMsg}</Text>}</>}

          <Text style={[s.h, { marginTop: 32 }]}>{tr('Asistent')}</Text>
          <Text style={s.note}>{tr('Komande rade i bez ovoga. Ako na računaru imaš Ollamu, upiši njegovu adresu, pa asistent odgovara i na druga pitanja dok ste na istoj mreži.')}</Text>
          <TextInput style={[s.input, { marginTop: 10 }]} value={value.ollama} onChangeText={ollama => patch({ ollama })} placeholder={tr('npr. 192.168.1.5')} placeholderTextColor={C.soft} autoCapitalize="none" autoCorrect={false} keyboardType="url" accessibilityLabel={tr('Adresa računara sa Ollamom')} />

          {backupSupported && <><Text onLayout={e => { copyY.current = e.nativeEvent.layout.y; }} style={[s.h, { marginTop: 32 }]}>{tr('Rezervna kopija')}</Text>
            <Text style={s.note}>{tr('Fajl sa obavezama, datumima, spiskom, podešavanjima i razgovorima. Sačuvaj ga van telefona, na primer na Google Drive. Nije šifrovan. AI ključevi i GitHub token nisu u njemu, pa ih posle vraćanja upisuješ ponovo.')}</Text>
            {copy ? <><Text style={[s.note, { color: C.text }]}>{tr`Kopija od ${dayMonth(dayKey(new Date(copy.at)))}: ${plural(summary(copy).tasks, 'obaveza', 'obaveze', 'obaveza')} i ${plural(summary(copy).chats, 'razgovor', 'razgovora', 'razgovora')}. Zameniće sadašnje obaveze, datume, spisak i podešavanja. Etcode razgovori ostaju i dopunjuju se.`}</Text>
              <View style={[s.row, { marginTop: 12 }]}><Pressable style={s.btn} accessibilityRole="button" onPress={() => { applyBackup(copy).catch(() => { setCopy(null); setCopyMsg(tr('Vraćanje nije uspelo. Pokušaj ponovo.')); }); }}><Text style={s.btnText}>{tr('Vrati ovu kopiju')}</Text></Pressable>
                <Pressable style={s.btn} accessibilityRole="button" onPress={() => setCopy(null)}><Text style={[s.btnText, { color: C.text }]}>{tr('Odustani')}</Text></Pressable></View></>
              : <View style={[s.row, { marginTop: 12 }]}><Pressable style={s.btn} accessibilityRole="button" onPress={() => { setCopyMsg(''); saveBackup().then(ok => { if (ok) setCopyMsg(tr('Kopija je sačuvana.')); }, () => setCopyMsg(tr('Kopija nije sačuvana. Izaberi drugo mesto.'))); }}><Text style={s.btnText}>{tr('Sačuvaj kopiju')}</Text></Pressable>
                <Pressable style={s.btn} accessibilityRole="button" onPress={() => { setCopyMsg(''); openBackup().then(b => { if (b) setCopy(b); else if (b === null) setCopyMsg(tr('Taj fajl nije kopija Pregleda.')); }, () => setCopyMsg(tr('Fajl nije otvoren. Pokušaj ponovo.'))); }}><Text style={s.btnText}>{tr('Vrati iz kopije')}</Text></Pressable></View>}
            {!!copyMsg && <Text style={s.note}>{copyMsg}</Text>}</>}

          <Text style={[s.h, { marginTop: 32 }]}>{tr('Izvor vesti')}</Text>
          {(Object.keys(SOURCES) as SourceId[]).map(id => (
            <Pressable key={id} style={s.between} accessibilityRole="radio" accessibilityState={{ checked: value.source === id }} onPress={() => patch({ source: id })}>
              <Text style={s.text}>{SOURCES[id].name}</Text><View style={[s.radio, value.source === id && { borderColor: C.accent, borderWidth: 7 }]} /></Pressable>))}
        </ScrollView>
      </SafeAreaView>
    </Modal>);
}
const s = sheet(() => ({
  page: { flex: 1, backgroundColor: C.ground },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12 },
  title: { fontFamily: F.head, fontSize: 30, color: C.text }, h: { fontFamily: F.head, fontSize: 20, color: C.text },
  label: { fontFamily: F.strong, fontSize: 15, color: C.text, marginBottom: 8, marginTop: 20 },
  input: { backgroundColor: C.raised, color: C.text, fontFamily: F.body, fontSize: 17, borderRadius: 24, paddingHorizontal: 18, height: 48 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 52 },
  btn: { backgroundColor: C.raised, borderRadius: 24, height: 48, paddingHorizontal: 16, justifyContent: 'center' }, btnText: { color: C.accent, fontFamily: F.strong, fontSize: 16 },
  step: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' },
  time: { fontFamily: F.head, fontSize: 18, color: C.text, width: 52, textAlign: 'center' },
  text: { fontFamily: F.body, fontSize: 17, color: C.text }, sub: { fontFamily: F.body, fontSize: 14, color: C.soft }, note: { fontFamily: F.body, fontSize: 15, color: C.soft, marginTop: 10, lineHeight: 21 },
  result: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.line }, radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: C.soft },
}));
