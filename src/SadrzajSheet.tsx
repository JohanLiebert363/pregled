// Jedna stranica sa svim delovima pregleda, kao „Sadržaj“ u Now Brief-u: šta se prikazuje i koja dozvola je za to potrebna.
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { AppState, PermissionsAndroid, Platform, Text, View } from 'react-native';
import { alarmSupported } from './phone';
import type { CardId } from './brief';
import { CHANNELS, findChannel, NONE, park, PEOPLE, PLACES, type Places } from './Dodaci';
import { Icon } from './icons';
import type { UI } from './glyphs';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { type BlockId, full, shift } from './redosled';
import { type Channel, type Person, quiet, silence, type Why, why } from './sadrzaj';
import { type Settings, useStored } from './store';
import { deviceSupported, notesInfo, notesSupported, usageAllowed, usageSettings } from './telefon';
import { C, F, sheet } from './theme';
import { toast } from './toast';
import { Chip, Toggle } from './ui';
import { tr } from './i18n';

type Part = [CardId, keyof typeof UI, string, string];
/** Nazivi i opisi. Redosled i grupe prate Now Brief. */
const GROUPS: [string, Part[]][] = [
  ['Događaji i zadaci', [['sledece', 'sat', 'Sledeća obaveza', 'Šta je sledeće i za koliko'], ['obaveze', 'obaveze', 'Obaveze za dan', 'Obaveze i kalendar'], ['troskovi', 'novac', 'Troškovi', 'Koliko je ostalo od mesečnog limita'], ['slozi', 'sat', 'Složi mi dan', 'Kad ima više obaveza bez vremena'], ['nedelja', 'datum', 'Narednih dana', 'Šta te čeka ove nedelje'], ['datum', 'datum', 'Važni datumi', 'Rođendani i odbrojavanja'], ['racuni', 'kopiraj', 'Računi i pretplate', 'Šta uskoro treba da platiš']]],
  ['Rutina', [['danas', 'biljka', 'Moj dan', 'Krugovi, tri najvažnije stvari i biljka'], ['niz', 'vatra', 'Niz i poeni', 'Dani zaredom i poeni za završene obaveze'], ['moji', 'zvezda', 'Moji alati', 'Omiljeni alati i šta je u njima novo'], ['ceka', 'alati', 'Čeka te', 'Kartice, jela, post i ono što je opet vreme da se uradi'], ['navike', 'kvaka', 'Navike', 'Koliko dana zaredom ih držiš'], ['alarm', 'alarm', 'Predlog alarma uveče', 'Prema prvoj obavezi sutra'], ['rezime', 'obaveze', 'Večernji rezime dana', 'Šta je završeno, a šta ostaje'], ['dnevnik', 'knjiga', 'Dnevnik', 'Uveče pita kakav je bio dan'], ['izvestaj', 'kvaka', 'Nedeljni izveštaj', 'Nedeljom uveče i ponedeljkom'], ['ai', 'iskra', 'Rezime uz AI', 'Tvoj dan u par rečenica']]],
  ['Zdravlje i dobrobit', [['zdravlje', 'koraci', 'Koraci i san', 'Iz Samsung Health-a, preko Health Connect-a'], ['voda', 'kap', 'Voda', 'Broji čaše, jednim dodirom'], ['lekovi', 'pilula', 'Vitamini i lekovi', 'Šta je danas uzeto'], ['brojaci', 'zbir', 'Brojači', 'Strane, proteini i ostalo što brojiš'], ['ekran', 'ekran', 'Vreme uz ekran', 'Koliko danas koristiš telefon i koje aplikacije']]],
  ['Vremenske prilike', [['vreme', 'vreme', 'Promene vremena', 'Kiša, zahlađenje i kvalitet vazduha'], ['upozorenje', 'opasnost', 'Upozorenja na opasno vreme', 'Oluja, grmljavina, sneg, led, vrućina i mraz']]],
  ['Putovanje i saobraćaj', [['put', 'avion', 'Putovanja', 'Let, voz ili hotel iz kalendara: prognoza i šta poneti'], ['saobracaj', 'auto', 'Gužva do posla i kuće', 'Otvara put u Google mapama'], ['parking', 'auto', 'Gde je auto parkiran', 'Zapamti mesto i vodi te nazad']]],
  ['Komunikacija', [['ljudi', 'telefon', 'Ljudi sa kojima želiš da se čuješ', 'Podseti te kad se dugo niste čuli']]],
  ['Uređaji', [['baterije', 'baterija', 'Baterije slušalica i sata', 'Povezani Bluetooth uređaji i telefon'], ['kuca', 'kuca', 'Pametan dom', 'Prečica do SmartThings-a']]],
  ['Zabava', [['vesti', 'vesti', 'Vesti', 'Iz izvora koji izabereš'], ['muzika', 'muzika', 'Muzika', 'Predlozi za Spotify prema danu i vremenu'], ['video', 'video', 'YouTube', 'Novi snimci kanala koje izabereš'], ['ideja', 'slika', 'Ideja za sliku', 'Svaki dan opis za Gemini (Nano Banana)']]],
];
const NATIVE: CardId[] = ['ekran', 'baterije'];

export function SadrzajSheet({ open, close, value, set, health, show, facts }: { facts: Omit<Why, 'places' | 'people' | 'silent' | 'channels'>; open: boolean; close: () => void; value: Settings; set: (f: (s: Settings) => Settings) => void; health: boolean; show: (w: 'poruke' | 'zdravlje') => void }) {
  const [sort, setSort] = useState(false), [asked, setAsked] = useState(false), want = useRef(false), [note, setNote] = useState<Partial<Record<CardId, string>>>({});
  const [people] = useStored<Person[]>(PEOPLE, []), [channels] = useStored<Channel[]>(CHANNELS, []), [places] = useStored<Places>(PLACES, NONE);
  const all: Why = { ...facts, people: people.length, silent: quiet(people, new Date()).length, channels: channels.length, places: !!(places.kuca.trim() || places.posao.trim()) }, reason = (k: CardId) => (value.cards[k] ? why(k, all) : '');
  const put = (k: CardId, on: boolean) => set(v => ({ ...v, cards: { ...v.cards, [k]: on } }));
  useEffect(() => { if (open) setSort(false); }, [open]);
  useEffect(() => { if (!open) return; const look = () => { if (want.current && usageAllowed()) { want.current = false; setAsked(false); put('ekran', true); } }; const sub = AppState.addEventListener('change', st => { if (st === 'active') look(); }); return () => sub.remove(); }, [open]);
  const ask = async (k: CardId, permission: string, since: number): Promise<boolean> => {
    if (+Platform.Version < since) return true;
    const ok = (await PermissionsAndroid.request(permission as Parameters<typeof PermissionsAndroid.request>[0])) === 'granted';
    setNote(n => ({ ...n, [k]: ok ? '' : tr('Dozvola nije data. Možeš da je uključiš u podešavanjima telefona, pod Aplikacije, Pregled, Dozvole.') })); return ok;
  };
  const turn = async (k: CardId, on: boolean) => {
    if (on && k === 'ekran' && !usageAllowed()) { want.current = true; setAsked(true); usageSettings(); return; }
    if (on && k === 'baterije' && !(await ask(k, 'android.permission.BLUETOOTH_CONNECT', 31))) return;
    put(k, on);
    if (on && k === 'zdravlje' && !value.health) show('zdravlje');
  };
  const usable = (k: CardId) => (k !== 'zdravlje' || health) && (k !== 'alarm' || alarmSupported) && (!NATIVE.includes(k) || deviceSupported) && (k !== 'kuca' || deviceSupported);
  const more: Partial<Record<CardId, ReactNode>> = {
    ekran: asked && <><Text style={f.note}>{tr('U podešavanjima koja su se otvorila uključi „Pregled“, pa se vrati ovde.')}</Text><Text style={f.note}>{tr('Ako Android kaže da je podešavanje ograničeno: otvori podatke o aplikaciji, dodirni tri tačke gore desno, izaberi „Dozvoli ograničena podešavanja“, pa pokušaj ponovo.')}</Text><View style={f.row}><Btn label={tr('Otvori podatke o aplikaciji')} onPress={() => { notesInfo(); }} /><Btn label={tr('Pokušaj ponovo')} onPress={() => { want.current = true; usageSettings(); }} /></View></>,
    saobracaj: value.cards.saobracaj && <Adrese />, parking: value.cards.parking && <View style={f.row}><Btn label={tr('Ovde sam parkirao')} onPress={() => { void park(); }} /></View>,
    ljudi: value.cards.ljudi && <Ljudi messages={value.poruke} />, video: value.cards.video && <Kanali />,
  };
  const tabs = <View key="deo" style={x.tabs} accessibilityRole="tablist"><Chip label={tr('Šta se vidi')} on={!sort} onPress={() => setSort(false)} /><Chip label={tr('Redosled')} on={sort} onPress={() => setSort(true)} /></View>;
  if (sort) return <Page open={open} close={close} title={tr('Sadržaj pregleda')}>{tabs}<Redosled key="red" value={value} set={set} usable={usable} /></Page>;
  return (
    <Page open={open} close={close} title={tr('Sadržaj pregleda')}>
      {tabs}
      <Text style={f.note}>{tr('Kartica se pojavi samo kada ima šta da kaže. Ispod uključene piše zašto je sada nema.')}</Text>
      {notesSupported && <Pressable style={f.between} accessibilityRole="button" onPress={() => show('poruke')}><View style={x.icon}><Icon name="mejl" color={C.ink} size={20} /></View><View style={{ flex: 1 }}><Text style={f.text}>{tr('Dogovori iz poruka')}</Text><Text style={x.sub}>{value.poruke ? tr('Uključeno') : tr('Poruke, mejlovi, propušteni pozivi i pošiljke')}</Text></View><Icon name="strelica" size={18} /></Pressable>}
      {GROUPS.map(([title, parts]) => { const list = parts.filter(([k]) => usable(k)); return !!list.length && <View key={title}><Text style={f.h}>{tr(title)}</Text>
        {list.map(([k, icon, name, about]) => <View key={k}><View style={[f.between, { minHeight: 68, paddingVertical: 8 }]}><View style={x.icon}><Icon name={icon} color={C.ink} size={20} /></View><View style={{ flex: 1 }}><Text style={f.text}>{tr(name)}</Text><Text style={x.sub}>{tr(about)}</Text>{!!reason(k) && <Text style={x.why}>{reason(k)}</Text>}</View><Toggle label={tr(name)} value={value.cards[k]} onChange={on => { void turn(k, on); }} /></View>
          {!!note[k] && <Text style={f.note}>{note[k]}</Text>}{!!more[k] && <View style={x.more}>{more[k]}</View>}</View>)}</View>; })}
      <Text style={[f.note, { marginTop: 28 }]}>{tr('Analiza vožnje i živa gužva u saobraćaju nisu dostupne drugim aplikacijama, pa za gužvu otvaramo Google mape.')}</Text>
    </Page>);
}
/** Samo uključene kartice. Strelica pomera za jedno mesto, a dodir na naziv vodi na vrh. */
function Redosled({ value, set, usable }: { value: Settings; set: (f: (s: Settings) => Settings) => void; usable: (k: CardId) => boolean }) {
  const parts = new Map(GROUPS.flatMap(g => g[1]).map(q => [q[0] as BlockId, q])), seen = full(value.red).filter(k => (k === 'ostalo' ? OTHER.some(q => value.cards[q]) : value.cards[k as CardId] && usable(k as CardId)));
  const move = (k: BlockId, by: -1 | 1 | 'vrh') => set(v => ({ ...v, red: shift(v.red, k, by, seen) }));
  return <View><Text style={f.note}>{tr('Strelice pomeraju karticu za jedno mesto, a dodir na naziv je vodi na vrh. Upozorenja i ono što upravo traje uvek stoje iznad svega.')}</Text>
    {seen.map((k, i) => { const q = parts.get(k), name = q ? tr(q[2]) : tr('Put, ljudi, muzika i video'); return <View key={k} style={[f.between, { minHeight: 60 }]}><Pressable onPress={() => move(k, 'vrh')} style={x.name} accessibilityRole="button" accessibilityLabel={tr`${name}, mesto ${i + 1}`} accessibilityHint={tr('Vodi karticu na vrh')}><View style={x.icon}><Icon name={q ? q[1] : 'muzika'} color={C.ink} size={20} /></View><Text style={[f.text, { flex: 1 }]}>{name}</Text></Pressable>
      <Pressable onPress={() => move(k, -1)} disabled={!i} style={[x.move, !i && { opacity: 0.25 }]} accessibilityRole="button" accessibilityLabel={tr`Gore: ${name}`}><Icon name="gore" color={C.accent} /></Pressable><Pressable onPress={() => move(k, 1)} disabled={i === seen.length - 1} style={[x.move, i === seen.length - 1 && { opacity: 0.25 }]} accessibilityRole="button" accessibilityLabel={tr`Dole: ${name}`}><Icon name="dole" color={C.accent} /></Pressable></View>; })}
    {!!value.red && <View style={f.row}><Btn label={tr('Vrati redosled aplikacije')} onPress={() => set(({ red, ...v }) => v)} /></View>}</View>;
}
const OTHER: CardId[] = ['saobracaj', 'ljudi', 'ekran', 'baterije', 'kuca', 'muzika', 'video', 'ideja'];
function Adrese() {
  const [v, set] = useStored<Places>(PLACES, NONE);
  return <><Field label={tr('Adresa kuće')} value={v.kuca} onChangeText={kuca => set(o => ({ ...o, kuca }))} maxLength={120} /><Field label={tr('Adresa posla ili škole')} value={v.posao} onChangeText={posao => set(o => ({ ...o, posao }))} maxLength={120} /><Text style={f.note}>{tr('Ujutru radnim danom vidiš put do posla, a uveče do kuće. Adrese ostaju na telefonu.')}</Text></>;
}
const EVERY = [[7, 'Nedeljno'], [14, 'Na dve nedelje'], [30, 'Svakog meseca']] as const;
function Ljudi({ messages }: { messages: boolean }) {
  const [list, set] = useStored<Person[]>(PEOPLE, []), [name, setName] = useState(''), [every, setEvery] = useState(14), now = new Date();
  const add = () => { const n = name.trim(); if (!n || list.length >= 30) return; if (list.some(p => p.name.toLowerCase() === n.toLowerCase())) { toast(tr('Ta osoba je već na spisku.')); return; } set(l => [...l, { id: `${Date.now()}`, name: n, every, last: Date.now() }]); setName(''); };
  return <>{list.map(p => <View key={p.id} style={x.item}><View style={{ flex: 1 }}><Text style={f.text}>{p.name}</Text><Text style={x.sub}>{silence(p, now)}</Text></View><Pressable hitSlop={8} onPress={() => set(l => l.filter(q => q.id !== p.id))} accessibilityRole="button" accessibilityLabel={tr`Obriši: ${p.name}`}><Icon name="zatvori" size={20} /></Pressable></View>)}
    <Field label={tr('Ime, kako piše u imeniku')} value={name} onChangeText={setName} maxLength={60} returnKeyType="done" onSubmitEditing={add} />
    <View style={f.row}>{EVERY.map(([n, l]) => <Chip key={n} raised label={tr(l)} on={every === n} onPress={() => setEvery(n)} />)}</View><View style={f.row}><Btn label={tr('Dodaj')} onPress={add} /></View>
    <Text style={f.note}>{messages ? tr('Kad ti ta osoba piše ili zove, brojanje kreće ispočetka samo.') : tr('Ako uključiš dogovore iz poruka, brojanje kreće ispočetka čim ti ta osoba piše ili pozove.')}</Text></>;
}
function Kanali() {
  const [list, set] = useStored<Channel[]>(CHANNELS, []), [text, setText] = useState(''), [busy, setBusy] = useState(false);
  const add = async () => { if (busy || !text.trim() || list.length >= 12) return; setBusy(true); const c = await findChannel(text).catch(() => null); setBusy(false); if (!c) { toast(tr('To nije YouTube kanal.')); return; } set(l => (l.some(q => q.id === c.id) ? l : [...l, c])); setText(''); if (!c.feed) toast(tr('Kanal nije pronađen, pa dodir otvara pretragu na YouTube-u.')); };
  return <>{list.map(c => <View key={c.id} style={x.item}><Text style={[f.text, { flex: 1 }]}>{c.name}</Text><Pressable hitSlop={8} onPress={() => set(l => l.filter(q => q.id !== c.id))} accessibilityRole="button" accessibilityLabel={tr`Obriši: ${c.name}`}><Icon name="zatvori" size={20} /></Pressable></View>)}
    <Field label={tr('Link ili @ime kanala')} value={text} onChangeText={setText} maxLength={200} autoCapitalize="none" autoCorrect={false} returnKeyType="done" onSubmitEditing={() => { void add(); }} /><View style={f.row}><Btn label={busy ? tr('Sačekaj') : tr('Dodaj')} onPress={() => { void add(); }} /></View></>;
}
const x = sheet(() => ({
  tabs: { flexDirection: 'row', gap: 8, marginBottom: 14 }, name: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 }, move: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  icon: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.lime, alignItems: 'center', justifyContent: 'center' }, sub: { fontFamily: F.body, fontSize: 14, lineHeight: 19, color: C.soft },
  why: { fontFamily: F.strong, fontSize: 14, lineHeight: 19, color: C.accent, marginTop: 2 }, more: { paddingLeft: 52, paddingBottom: 14 }, item: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 },
}));
