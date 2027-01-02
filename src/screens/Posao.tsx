// Posao: početna, raspored, prilike, upiti, klijenti, novac, automatika i poslovna pošta.
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { dayKey, hhmm } from '../brief';
import { dayMonth } from '../dates';
import { Icon } from '../icons';
import { type Client, clientByMail, type Firm, isOpen, type Lead, money, moneyAll, queue, type Stage, stageName, STAGES, totals, waited } from '../posao';
import { type Work, loadWork, useWork } from '../posaoData';
import { Block, Input, Seg, Tile, w } from '../PosaoIzgled';
import { Btn } from '../Page';
import { leadToJob, type Win, WorkWindow } from '../PosaoRad';
import { type ClientDraft, ClientSheet, FirmSheet, type LeadDraft, LeadSheet, MailSheet } from '../PosaoSheets';
import { chances, type Shop } from '../poslovi';
import { MailList, MailRow } from '../Posta';
import { checkMail, type Inbox, type MailItem, useInbox } from '../posta';
import { Pressable } from '../press';
import { C, F, sheet } from '../theme';
import { Card, Heading, Lime, s } from '../ui';
import { tr } from '../i18n';
import { type AutoTab, Automations, Chances, Home, Money, Numbers, Schedule } from './PosaoDelovi';

const VIEWS = [['pocetna', 'Početna'], ['raspored', 'Raspored'], ['prilike', 'Prilike'], ['upiti', 'Upiti'], ['klijenti', 'Klijenti'], ['novac', 'Novac'], ['brojke', 'Brojke'], ['automatika', 'Automatika'], ['posta', 'Pošta']] as const;
type View_ = (typeof VIEWS)[number][0];
/** Ovo stoji u bazi koja je stigla sa rasporedom i računima. */
const MORE: View_[] = ['raspored', 'prilike', 'novac', 'brojke', 'automatika'];
const why = (l: Lead, w: 'podsetnik' | 'nov', now: Date) => (w === 'podsetnik' ? l.podseti_sta || tr`Podsetnik za ${dayMonth(l.podseti!)}` : tr`Čeka tvoj odgovor ${waited(l.napravljeno, now.getTime())}`);

export function Posao({ now }: { now: Date }) {
  const work = useWork(), box = useInbox(), [view, setView] = useState<View_>('pocetna'), [pick, setPick] = useState<string | null>(null), [stage, setStage] = useState<Stage | 'otvoreni'>('otvoreni'), [q, setQ] = useState(''), [win, setWin] = useState<Win>(null), [first, setFirst] = useState<AutoTab>('spisak');
  const [firm, setFirm] = useState<Partial<Firm> | null>(null), [client, setClient] = useState<ClientDraft | null>(null), [lead, setLead] = useState<Lead | LeadDraft | null>(null), [mail, setMail] = useState<MailItem | null>(null);
  useEffect(() => { void loadWork(); void checkMail(); }, []);
  const firms = work.firms, one = firms.find(q => q.id === pick) ?? (firms.length === 1 ? firms[0] : null), id = one?.id, mine = <T extends { firma_id: string }>(l: T[]) => (id ? l.filter(q => q.firma_id === id) : l);
  const leads = mine(work.leads), clients = mine(work.clients), name = (id: string) => work.clients.find(c => c.id === id)?.ime ?? '', home = one ?? firms[0];
  const shop = useMemo<Shop>(() => { const own = <T extends { firma_id: string }>(l: T[]) => (id ? l.filter(q => q.firma_id === id) : l); return { firms: id ? work.firms.filter(f => f.id === id) : work.firms, clients: own(work.clients), leads: own(work.leads), jobs: own(work.jobs), docs: own(work.docs), sent: own(work.sent) }; }, [work, id]);
  const found = useMemo(() => (work.more ? chances(shop, now) : []), [shop, work.more, dayKey(now)]);
  const line = (l: Lead, text: string) => { const c = firms.find(q => q.id === l.firma_id)?.valuta ?? 'RSD'; return (
    <Pressable key={l.id} onPress={() => setLead(l)} style={w.row} accessibilityRole="button"><View style={{ flex: 1 }}><Text style={w.strong}>{name(l.klijent_id)}</Text><Text style={w.sub} numberOfLines={2}>{l.posao}</Text><Text style={w.hot} numberOfLines={2}>{text}</Text></View>
      {!!l.vrednost && <Text style={w.strong}>{money(Number(l.vrednost), c)}</Text>}<Icon name="strelica" size={16} color={C.soft} /></Pressable>); };
  const who = (from: string) => clientByMail(work.clients, from)?.ime;
  const fromMail = (m: MailItem) => { if (!home) return setFirm({}); const c = clientByMail(clients, m.from); setLead({ firma_id: c?.firma_id ?? home.id, client: c ?? { ime: m.name, mejl: m.from }, posao: m.subject.slice(0, 160), poruka: m.text, izvor: 'mejl' }); };

  const todo = queue(leads, dayKey(now)), sum = totals(leads, id => firms.find(q => q.id === id)?.valuta ?? 'RSD', now.getTime()), hot = box.items.filter(m => m.hot && !m.read).slice(0, 5);
  const shown = leads.filter(l => (stage === 'otvoreni' ? isOpen(l) : l.faza === stage)), match = clients.filter(c => `${c.ime} ${c.mejl ?? ''} ${c.telefon ?? ''}`.toLowerCase().includes(q.trim().toLowerCase()));
  const part = { shop, now, open: setWin, go: (v: View_, t: AutoTab = 'spisak') => { setFirst(t); setView(v); } }, ready = work.more && firms.length > 0, badge = { prilike: found.length, upiti: todo.length, posta: hot.length } as Partial<Record<View_, number>>;
  const adds = !home ? null : view === 'klijenti' ? { label: tr('Novi klijent'), go: () => setClient({ firma_id: home.id }) } : view === 'upiti' || !ready ? { label: tr('Novi upit'), go: () => setLead({ firma_id: home.id }) } : { label: tr('Novi posao'), go: () => setWin({ t: 'posao', v: { firma_id: home.id, dan: dayKey(now) } }) };
  const waiting = <><Block title={tr('Na tebe čeka')} link={leads.length ? tr('Svi upiti') : undefined} onLink={() => setView('upiti')}>{todo.slice(0, 6).map(({ lead: l, why: y }) => line(l, why(l, y, now)))}{!todo.length && <Text style={w.sub}>{tr('Svima si se javio.')}</Text>}</Block>
    {hot.length > 0 && <Block title={tr('Važna pošta')} link={tr('Sva pošta')} onLink={() => setView('posta')}>{hot.map(m => <MailRow key={m.id} m={m} now={now} name={who(m.from)} open={setMail} />)}</Block>}
    {(!!moneyAll(sum.open) || !!moneyAll(sum.won)) && <View style={w.tiles}><Tile label={tr('Otvoreni upiti')} value={moneyAll(sum.open) || '0'} /><Tile label={tr('Dobijeni za 30 dana')} value={moneyAll(sum.won) || '0'} /></View>}</>;
  return (
    <View style={{ paddingHorizontal: 18 }}>
      <View style={x.top}><Text style={w.big} accessibilityRole="header">{tr('Posao')}</Text>{ready && <Btn label={tr('Pitaj')} onPress={() => setWin({ t: 'boss', firm: home.id })} />}{adds && view !== 'posta' && <Lime label={adds.label} onPress={adds.go} />}</View>
      {firms.length > 0 && <Seg label={tr('Posao')} on={view} pick={v => { setFirst('spisak'); setView(v); }} items={VIEWS.map(([k, l]) => ({ k, label: tr(l), n: badge[k] }))} />}
      {firms.length > 1 && <Seg label={tr('Firma')} on={one?.id ?? ''} pick={k => setPick(k || null)} items={[{ k: '', label: tr('Sve firme') }, ...firms.map(q => ({ k: q.id, label: q.naziv }))]} />}
      {work.failed && <Pressable onPress={() => { void loadWork(); }} accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center' }}><Text style={w.bad}>{work.at ? tr`Nema veze, podaci su od ${hhmm(work.at)}.` : tr('Podaci nisu učitani.')} {tr('Pokušaj ponovo')}</Text></Pressable>}
      {work.busy && !work.at && <ActivityIndicator color={C.text} style={{ marginVertical: 16 }} />}
      {!firms.length && !!work.at && <Card><Text style={s.title}>{tr('Dodaj svoju firmu')}</Text><Text style={s.text}>{tr('Posle toga upisuješ klijente i upite, a Pregled te podseti kome da se javiš. Možeš da vodiš i više firmi.')}</Text><View style={w.acts}><Lime label={tr('Dodaj firmu')} onPress={() => setFirm({})} /></View></Card>}
      {!work.more && !work.busy && firms.length > 0 && MORE.includes(view) && <Card><Text style={w.text}>{tr('Raspored, računi i automatika trenutno nisu dostupni. Upiti i klijenti rade.')}</Text><View style={w.acts}><Lime label={tr('Pokušaj ponovo')} onPress={() => { void loadWork(); }} /></View></Card>}

      {view === 'pocetna' && firms.length > 0 && (ready ? <Home {...part} chances={found} waiting={waiting} /> : waiting)}
      {view === 'pocetna' && firms.length > 0 && <Block title={firms.length > 1 ? tr('Tvoje firme') : tr('Tvoja firma')} link={tr('Dodaj firmu')} onLink={() => setFirm({})}>{firms.map(q => <Pressable key={q.id} onPress={() => setFirm(q)} style={w.row} accessibilityRole="button"><View style={{ flex: 1 }}><Text style={w.strong}>{q.naziv}</Text><Text style={w.sub} numberOfLines={1}>{[q.telefon, q.mejl].filter(Boolean).join(', ') || tr('Dodaj telefon, mejl i račun za uplatu')}</Text></View><Icon name="strelica" size={16} color={C.soft} /></Pressable>)}</Block>}
      {ready && view === 'raspored' && <Schedule {...part} />}{ready && view === 'prilike' && <Chances {...part} chances={found} />}{ready && view === 'novac' && <Money {...part} firm={home} />}{ready && view === 'brojke' && <Numbers {...part} />}{ready && view === 'automatika' && <Automations {...part} firm={home} first={first} />}

      {view === 'upiti' && firms.length > 0 && <><Seg label={tr('Dokle je stiglo')} on={stage} pick={setStage} items={(['otvoreni', ...STAGES] as const).map(k => ({ k, label: k === 'otvoreni' ? tr('Otvoreni') : stageName(k), n: leads.filter(l => (k === 'otvoreni' ? isOpen(l) : l.faza === k)).length }))} />
        <Card>{shown.slice(0, 100).map(l => line(l, l.podseti && isOpen(l) ? tr`Podsetnik za ${dayMonth(l.podseti)}` : stageName(l.faza)))}{!shown.length && <Text style={w.sub}>{tr('Ovde još nema upita.')}</Text>}</Card></>}

      {view === 'klijenti' && firms.length > 0 && <><View style={{ marginTop: 12 }}><Input label={tr('Traži klijenta')} placeholder={tr('Traži po imenu, mejlu ili telefonu')} value={q} onChangeText={setQ} /></View>
        <Card>{match.slice(0, 100).map((c: Client) => <Pressable key={c.id} onPress={() => setClient(c)} style={w.row} accessibilityRole="button"><View style={{ flex: 1 }}><Text style={w.strong}>{c.ime}</Text>{!!(c.telefon || c.mejl) && <Text style={w.sub} numberOfLines={1}>{[c.telefon, c.mejl].filter(Boolean).join(', ')}</Text>}</View><Icon name="strelica" size={16} color={C.soft} /></Pressable>)}
          {!match.length && <Text style={w.sub}>{clients.length ? tr('Nema klijenta sa tim podacima.') : tr('Još nema klijenata.')}</Text>}</Card></>}

      {view === 'posta' && <MailList work now={now} name={who} open={setMail} />}

      <FirmSheet value={firm} close={() => setFirm(null)} saved={v => setPick(v.id)} /><ClientSheet value={client} close={() => setClient(null)} lead={setLead} open={setWin} />
      <LeadSheet value={lead} close={() => setLead(null)} next={ready ? { job: l => setWin({ t: 'posao', v: leadToJob(l) }), quote: l => setWin({ t: 'dok', v: { firma_id: l.firma_id, klijent_id: l.klijent_id, upit_id: l.id, vrsta: 'ponuda', stavke: [{ opis: l.posao, kolicina: 1, cena: Number(l.vrednost) || 0 }] } }) } : undefined} />
      <MailSheet mail={mail} close={() => setMail(null)} toLead={fromMail} /><WorkWindow win={win} open={setWin} />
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
  top: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, marginBottom: 2 },
  why: { color: C.accent, fontFamily: F.strong, fontSize: 14, marginTop: 2 }, note: { color: C.soft, fontFamily: F.body, fontSize: 15, lineHeight: 20, marginTop: 1 }, small: { paddingVertical: 7 },
}));
