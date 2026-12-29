// Posao: ko danas čeka, upiti, klijenti i poslovna pošta. Tok je isti kao u LeadFlow-u.
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { TextInput } from '../TextInput';
import { dayKey, hhmm } from '../brief';
import { dayMonth } from '../dates';
import { Icon } from '../icons';
import { f } from '../Page';
import { type Client, clientByMail, type Firm, isOpen, type Lead, money, moneyAll, queue, type Stage, stageName, STAGES, totals, waited } from '../posao';
import { type Work, loadWork, useWork } from '../posaoData';
import { BoxSheet, type ClientDraft, ClientSheet, FirmSheet, type LeadDraft, LeadSheet, MailSheet } from '../PosaoSheets';
import { checkMail, disconnectBox, type Inbox, type MailItem, markRead, useInbox } from '../posta';
import { Pressable } from '../press';
import { mailSupported } from '../telefon';
import { C, F, sheet } from '../theme';
import { Card, Chip, Heading, Lime, s } from '../ui';
import { tr } from '../i18n';

const VIEWS = [['danas', 'Danas'], ['upiti', 'Upiti'], ['klijenti', 'Klijenti'], ['posta', 'Pošta']] as const;
type View_ = (typeof VIEWS)[number][0];
const when = (t: number, now: Date) => (!t ? '' : dayKey(new Date(t)) === dayKey(now) ? hhmm(t) : dayMonth(dayKey(new Date(t))));
const why = (l: Lead, w: 'podsetnik' | 'nov', now: Date) => (w === 'podsetnik' ? l.podseti_sta || tr`Podsetnik za ${dayMonth(l.podseti!)}` : tr`Čeka tvoj odgovor ${waited(l.napravljeno, now.getTime())}`);

export function Posao({ now }: { now: Date }) {
  const work = useWork(), box = useInbox(), [view, setView] = useState<View_>('danas'), [pick, setPick] = useState<string | null>(null), [stage, setStage] = useState<Stage | 'otvoreni'>('otvoreni'), [q, setQ] = useState('');
  const [firm, setFirm] = useState<Partial<Firm> | null>(null), [client, setClient] = useState<ClientDraft | null>(null), [lead, setLead] = useState<Lead | LeadDraft | null>(null), [mail, setMail] = useState<MailItem | null>(null), [boxOpen, setBoxOpen] = useState(false), [cut, setCut] = useState(false);
  useEffect(() => { void loadWork(); void checkMail(); }, []);
  const firms = work.firms, one = firms.find(q => q.id === pick) ?? (firms.length === 1 ? firms[0] : null), mine = <T extends { firma_id: string }>(l: T[]) => (one ? l.filter(q => q.firma_id === one.id) : l);
  const leads = mine(work.leads), clients = mine(work.clients), name = (id: string) => work.clients.find(c => c.id === id)?.ime ?? '', home = one ?? firms[0];
  const line = (l: Lead, text: string) => { const c = firms.find(q => q.id === l.firma_id)?.valuta ?? 'RSD'; return (
    <Pressable key={l.id} onPress={() => setLead(l)} style={x.row} accessibilityRole="button"><View style={{ flex: 1 }}><Text style={s.itemText}>{name(l.klijent_id)}</Text><Text style={s.sub} numberOfLines={2}>{l.posao}</Text><Text style={x.why} numberOfLines={2}>{text}</Text></View>
      {!!l.vrednost && <Text style={x.money}>{money(Number(l.vrednost), c)}</Text>}<Icon name="strelica" size={18} color={C.soft} /></Pressable>); };
  const letter = (m: MailItem) => (
    <Pressable key={m.id} onPress={() => { markRead(m.id); setMail(m); }} style={x.row} accessibilityRole="button"><View style={[x.dot, !m.read && { backgroundColor: C.accent }]} /><View style={{ flex: 1 }}>
      <Text style={[s.itemText, !m.read && { fontFamily: F.strong }]} numberOfLines={1}>{clientByMail(work.clients, m.from)?.ime ?? m.name}</Text><Text style={x.note} numberOfLines={3}>{m.note || m.subject}</Text>{!!m.todo && <Text style={x.why}>{m.todo}</Text>}</View><Text style={s.sub}>{when(m.at, now)}</Text></Pressable>);
  const fromMail = (m: MailItem) => { if (!home) return setFirm({}); const c = clientByMail(clients, m.from); setLead({ firma_id: c?.firma_id ?? home.id, client: c ?? { ime: m.name, mejl: m.from }, posao: m.subject.slice(0, 160), poruka: m.text, izvor: 'mejl' }); };

  const todo = queue(leads, dayKey(now)), sum = totals(leads, id => firms.find(q => q.id === id)?.valuta ?? 'RSD', now.getTime()), hot = box.items.filter(m => m.hot && !m.read).slice(0, 5);
  const shown = leads.filter(l => (stage === 'otvoreni' ? isOpen(l) : l.faza === stage)), found = clients.filter(c => `${c.ime} ${c.mejl ?? ''} ${c.telefon ?? ''}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <View style={{ paddingHorizontal: 18 }}>
      <View style={x.top}><Text style={x.big} accessibilityRole="header">{tr('Posao')}</Text>{!!home && view !== 'posta' && <Lime label={view === 'klijenti' ? tr('Novi klijent') : tr('Novi upit')} onPress={() => (view === 'klijenti' ? setClient({ firma_id: home.id }) : setLead({ firma_id: home.id }))} />}</View>
      {firms.length > 0 && <View style={x.chips}>{firms.length > 1 && <Chip label={tr('Sve firme')} on={!one} onPress={() => setPick(null)} />}{firms.map(q => <Chip key={q.id} label={q.naziv} on={one?.id === q.id} onPress={() => (one?.id === q.id ? setFirm(q) : setPick(q.id))} />)}<Chip label={tr('Dodaj firmu')} on={false} onPress={() => setFirm({})} /></View>}
      <View style={x.chips} accessibilityRole="tablist">{VIEWS.map(([k, l]) => <Chip key={k} label={tr(l)} on={view === k} onPress={() => setView(k)} />)}</View>
      {work.failed && <Pressable onPress={() => { void loadWork(); }} accessibilityRole="button"><Text style={s.warn}>{work.at ? tr`Nema veze, podaci su od ${hhmm(work.at)}.` : tr('Podaci nisu učitani.')} {tr('Pokušaj ponovo')}</Text></Pressable>}
      {work.busy && !work.at && <ActivityIndicator color={C.accent} style={{ marginVertical: 16 }} />}
      {view !== 'posta' && !firms.length && !!work.at && <Card><Text style={s.title}>{tr('Dodaj svoju firmu')}</Text><Text style={s.text}>{tr('Posle toga upisuješ klijente i upite, a Pregled te podseti kome da se javiš. Možeš da vodiš i više firmi.')}</Text><View style={f.row}><Lime label={tr('Dodaj firmu')} onPress={() => setFirm({})} /></View></Card>}

      {view === 'danas' && firms.length > 0 && <>
        <Heading title={tr('Na tebe čeka')} /><Card>{todo.map(({ lead: l, why: w }) => line(l, why(l, w, now)))}{!todo.length && <Text style={s.note}>{tr('Svima si se javio.')}</Text>}</Card>
        {hot.length > 0 && <><Heading title={tr('Važna pošta')} link={tr('Sva pošta')} onLink={() => setView('posta')} /><Card>{hot.map(letter)}</Card></>}
        {(!!moneyAll(sum.open) || !!moneyAll(sum.won)) && <><Heading title={tr('Vrednost poslova')} /><Card>
          <View style={f.between}><Text style={s.itemText}>{tr('Otvoreni')}</Text><Text style={x.money}>{moneyAll(sum.open) || '0'}</Text></View><View style={f.between}><Text style={s.itemText}>{tr('Dobijeni za 30 dana')}</Text><Text style={x.money}>{moneyAll(sum.won) || '0'}</Text></View></Card></>}</>}

      {view === 'upiti' && firms.length > 0 && <><View style={x.chips} accessibilityRole="tablist">{(['otvoreni', ...STAGES] as const).map(k => { const n = leads.filter(l => (k === 'otvoreni' ? isOpen(l) : l.faza === k)).length; return <Chip key={k} label={`${k === 'otvoreni' ? tr('Otvoreni') : stageName(k)} ${n}`} on={stage === k} onPress={() => setStage(k)} />; })}</View>
        <Card>{shown.slice(0, 100).map(l => line(l, l.podseti ? tr`Podsetnik za ${dayMonth(l.podseti)}` : stageName(l.faza)))}{!shown.length && <Text style={s.note}>{tr('Ovde još nema upita.')}</Text>}</Card></>}

      {view === 'klijenti' && firms.length > 0 && <><TextInput style={f.input} value={q} onChangeText={setQ} placeholder={tr('Traži po imenu, mejlu ili telefonu')} placeholderTextColor={C.soft} accessibilityLabel={tr('Traži klijenta')} />
        <Card>{found.slice(0, 100).map((c: Client) => <Pressable key={c.id} onPress={() => setClient(c)} style={x.row} accessibilityRole="button"><View style={{ flex: 1 }}><Text style={s.itemText}>{c.ime}</Text>{!!(c.telefon || c.mejl) && <Text style={s.sub} numberOfLines={1}>{[c.telefon, c.mejl].filter(Boolean).join(', ')}</Text>}</View><Icon name="strelica" size={18} color={C.soft} /></Pressable>)}
          {!found.length && <Text style={s.note}>{clients.length ? tr('Nema klijenta sa tim podacima.') : tr('Još nema klijenata.')}</Text>}</Card></>}

      {view === 'posta' && (!box.email ? <Card><Text style={s.title}>{tr('Poveži poslovni mejl')}</Text><Text style={s.text}>{mailSupported ? tr('AI sam čita nove mejlove i javi ti ko šta traži i do kada.') : tr('Pošta radi samo u instaliranoj aplikaciji na Androidu.')}</Text>{mailSupported && <View style={f.row}><Lime label={tr('Poveži poštu')} onPress={() => setBoxOpen(true)} /></View>}</Card> : <>
        <Heading title={box.email} link={box.busy ? undefined : tr('Osveži')} onLink={() => { void checkMail(); }} />
        {!!box.error && <Text style={s.warn}>{box.error}</Text>}{box.busy && <ActivityIndicator color={C.accent} style={{ marginTop: 14, alignSelf: 'flex-start' }} accessibilityLabel={tr('Čitam poštu')} />}
        <Card>{box.items.map(letter)}{!box.items.length && !box.busy && <Text style={s.note}>{tr('Nema novih mejlova.')}</Text>}</Card>
        {cut ? <><Text style={f.note}>{tr('Lozinka i sažeci se brišu sa telefona. Mejlovi u sandučetu ostaju.')}</Text><View style={f.row}><Pressable style={f.btn} accessibilityRole="button" onPress={() => { setCut(false); void disconnectBox(); }}><Text style={[f.btnText, { color: C.red }]}>{tr('Prekini vezu')}</Text></Pressable><Pressable style={f.btn} accessibilityRole="button" onPress={() => setCut(false)}><Text style={f.btnText}>{tr('Odustani')}</Text></Pressable></View></>
          : <Pressable style={f.link} accessibilityRole="button" onPress={() => setCut(true)}><Text style={f.btnText}>{tr('Prekini vezu sa poštom')}</Text></Pressable>}</>)}

      <FirmSheet value={firm} close={() => setFirm(null)} saved={v => setPick(v.id)} /><ClientSheet value={client} close={() => setClient(null)} lead={setLead} /><LeadSheet value={lead} close={() => setLead(null)} />
      <MailSheet mail={mail} close={() => setMail(null)} toLead={fromMail} /><BoxSheet open={boxOpen} close={() => setBoxOpen(false)} />
    </View>);
}

/** Kartica na početku Pregleda: samo kad neko čeka. */
export function PosaoCard({ work, box, now, open }: { work: Work; box: Inbox; now: Date; open: () => void }) {
  const todo = queue(work.leads, dayKey(now)), hot = box.items.filter(m => m.hot && !m.read);
  if (!todo.length && !hot.length) return null;
  const name = (l: Lead) => work.clients.find(c => c.id === l.klijent_id)?.ime ?? '';
  return (
    <View><Heading title={tr('Posao')} link={tr('Otvori')} onLink={open} /><Card>
      {todo.slice(0, 3).map(({ lead: l, why: w }) => <View key={l.id} style={x.small}><Text style={s.itemText}>{name(l)}</Text><Text style={x.why} numberOfLines={2}>{why(l, w, now)}</Text></View>)}
      {hot.slice(0, 3).map(m => <View key={m.id} style={x.small}><Text style={s.itemText} numberOfLines={1}>{m.name}</Text><Text style={x.note} numberOfLines={2}>{m.note}</Text></View>)}</Card></View>);
}
const x = sheet(() => ({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 14 }, big: { color: C.text, fontFamily: F.head, fontSize: 32 }, chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingVertical: 8 }, why: { color: C.accent, fontFamily: F.strong, fontSize: 14, marginTop: 2 }, note: { color: C.soft, fontFamily: F.body, fontSize: 15, lineHeight: 20, marginTop: 1 },
  money: { color: C.text, fontFamily: F.head, fontSize: 16 }, dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: 'transparent' }, small: { paddingVertical: 7 },
}));
