import { pinned, type ProWin } from '../alati';
import { type ReactNode, useState } from 'react';
import { ScrollView, Share, Text, View } from 'react-native';
import { Pressable } from '../press';
import { AiTip } from '../ai';
import { addDays, agenda, slotFor, type CalEvent, dayKey, dayName, type Task } from '../brief';
import { dayMonth, type Special } from '../dates';
import type { Buy } from '../shop';
import { C, F, sheet } from '../theme';
import type { Habit } from '../navike';
import type { Bill } from '../racuni';
import { Bills, Dates, Habits, Shop } from './Lists';
import { AddBar, Card, Chip, Heading, Item, s, TaskActions } from '../ui';
import { UI } from '../glyphs';
import { Icon } from '../icons';
import { toastUndo } from '../toast';
import { Rise } from '../motion';
import { asText, type Smart, smartList } from '../filteri';
import { Btn } from '../Page';
import { inTag, lists } from '../liste';
import { low, tr } from '../i18n';
import { repeating, repeatLabel } from '../repeat';
import { closing } from '../rok';

const VIEWS = [['obaveze', 'Obaveze'], ['kupovina', 'Kupovina'], ['beleske', 'Beleške'], ['navike', 'Navike'], ['troskovi', 'Troškovi'], ['racuni', 'Računi'], ['datumi', 'Datumi']] as const;
export type ListView = (typeof VIEWS)[number][0];
export type { ProWin };
/** Zaključano na besplatnom planu. Ostalo radi, bar u osnovnom obimu. */
const LOCKED: ProWin[] = ['slozi', 'cilj', 'izvestaj'];
const PRO: [ProWin, string, keyof typeof UI][] = [['alati', 'Svi alati', 'alati'], ['raspored', 'Raspored#dan', 'raspored'], ['mesec', 'Mesec#kalendar', 'kalendar'], ['danas', 'Moj dan', 'biljka'], ['energija', 'Energija', 'baterija'], ['trening', 'Trening', 'teg'], ['niz', 'Niz i poeni', 'vatra'], ['slozi', 'Složi mi dan', 'sat'], ['cilj', 'Cilj u plan', 'iskra'], ['kraj', 'Završi dan', 'san'], ['sabloni', 'Šabloni', 'kopiraj'], ['fokus', 'Fokus', 'meta'], ['dnevnik', 'Dnevnik', 'knjiga'], ['voda', 'Voda', 'kap'], ['izvestaj', 'Tvoja nedelja', 'kvaka']];

export function Agenda({ now, events, tasks, add, connect, toggle, remove, edit, step, find, notes, shop, setShop, cards, dates, addDate, editDate, photo, view, setView, act, aiAuto, pro, plus, pins, habits, setHabits, bills, setBills, editBill, paid, spends, stats, type, smarts, smart, setSmart }: TaskActions & { smarts: Smart[]; /** Izabrana pametna lista. */ smart: string; setSmart: (id: string) => void; /** Sa pločice ili prečice: odmah se piše. */ type: number; stats: (h: Habit) => void; /** Pretraga svega. */ find: () => void; notes: ReactNode; spends: ReactNode; /** Složi dan, cilj u plan i nedeljni izveštaj. */ pro: (w: ProWin) => void; plus: boolean; pins: ProWin[]; photo: () => void; act: (command: string) => Promise<string>; aiAuto: boolean; now: Date; events: CalEvent[]; tasks: Task[]; add: (t: string) => boolean; connect?: () => void;
  cards?: () => void; shop: Buy[]; setShop: (f: (l: Buy[]) => Buy[]) => void; dates: Special[]; addDate: (d: Omit<Special, 'id'>) => void; editDate: (d: Special) => void; habits: Habit[]; setHabits: (f: (l: Habit[]) => Habit[]) => void; bills: Bill[]; setBills: (f: (l: Bill[]) => Bill[]) => void; editBill: (b: Bill) => void; paid: (b: Bill) => void; view: ListView; setView: (v: ListView) => void }) {
  const today = dayKey(now), t = now.getTime(), tags = lists(tasks), [only, setOnly] = useState(''), rule = smarts.find(q => q.id === smart), tag = rule ? rule.tag ?? '' : tags.some(q => q.tag === only) ? only : '', mine = tag ? tasks.filter(q => inTag(q.title, tag)) : tasks, put = (text: string) => add(tag && text.trim() && !inTag(text, tag) ? `${text} #${tag}` : text);
  const days = Array.from({ length: 8 }, (_, i) => dayKey(addDays(now, i))).map((k, i) => ({ k, name: i === 0 ? tr('Danas') : i === 1 ? tr('Sutra') : dayName(k), rows: agenda(tag ? [] : events, mine, k, k === today) }));
  const later = mine.filter((q, i) => q.date > days[7].k && mine[i - 1]?.id.split('@')[0] !== q.id.split('@')[0]).sort((a, b) => a.date.localeCompare(b.date));
  const chosen = rule ? smartList(tasks, rule, now) : [];
  const near = closing(mine, now), many = tasks.filter(q => !q.done && !repeating(q)).length > 3;
  return (
    <View style={{ paddingHorizontal: 18 }}>
      <View style={x.head}><Text style={x.big} accessibilityRole="header">{tr(VIEWS.find(([k]) => k === view)![1])}</Text><Pressable onPress={find} style={x.find} accessibilityRole="button" accessibilityLabel={tr('Pretraga')}><Icon name="trazi" /></Pressable></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={x.bleed} contentContainerStyle={x.chips} accessibilityRole="tablist" keyboardShouldPersistTaps="handled">{VIEWS.map(([k, l]) => <Chip key={k} label={tr(l)} on={view === k} onPress={() => setView(k)} />)}</ScrollView>
      {view === 'kupovina' && <Shop list={shop} set={setShop} cards={cards} />}
      {view === 'navike' && <Habits list={habits} now={now} set={setHabits} stats={stats} />}
      {view === 'beleske' && notes}
      {view === 'troskovi' && spends}
      {view === 'racuni' && <Bills list={bills} now={now} set={setBills} edit={editBill} paid={paid} />}
      {view === 'datumi' && <Dates list={dates} now={now} add={addDate} edit={editDate} contacts={() => pro('rodjendani')} />}
      {view === 'obaveze' && <><Rise><AddBar onAdd={put} photo={photo} type={type} /></Rise>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[x.bleed, { marginTop: 12, marginBottom: 2 }]} contentContainerStyle={x.chips} keyboardShouldPersistTaps="handled">{[PRO[0], ...pinned(pins), ...PRO.slice(1).filter(q => !pins.includes(q[0]))].map(([k, l, i]) => <Pressable key={k} onPress={() => pro(k)} style={x.pro} accessibilityRole="button"><Icon name={i} size={18} color={C.accent} /><Text style={x.proText}>{tr(l)}</Text>{!plus && LOCKED.includes(k) && <View style={x.tag}><Text style={x.tagText}>Pro</Text></View>}</Pressable>)}</ScrollView>
      {tags.length + smarts.length > 0 && <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[x.bleed, { marginTop: 2, marginBottom: 2 }]} contentContainerStyle={x.chips} accessibilityRole="tablist" keyboardShouldPersistTaps="handled"><Chip label={tr('Sve#liste')} on={!tag && !rule} onPress={() => { setOnly(''); setSmart(''); }} />{smarts.map(q => { const on = rule === q; return <Chip key={q.id} label={`${q.name} ${smartList(tasks, q, now).length}`} on={on} icon={<Icon name="levak" size={16} color={on ? C.ink : C.accent} />} onPress={() => setSmart(on ? '' : q.id)} />; })}{tags.map(q => <Chip key={q.tag} label={`#${q.tag} ${q.n}`} on={!rule && tag === q.tag} onPress={() => { setSmart(''); setOnly(q.tag); }} />)}</ScrollView>}
      {connect && <Pressable onPress={connect} accessibilityRole="button"><Text style={s.warn}>{tr('Poveži kalendar telefona')}</Text></Pressable>}
      {rule ? <>{chosen.length ? <Card>{chosen.map(q => <Item key={q.id} r={{ id: `t${q.id}`, title: q.title, at: 0, task: q, time: q.time, sub: [q.date < today ? tr('Kasni') : '', q.date === today ? tr('Danas') : dayMonth(q.date), repeating(q) && low(repeatLabel(q))].filter(Boolean).join(', ') }} toggle={r => { toggle(r); if (!r.task!.done) toastUndo(tr`Završeno: ${r.title}`, () => toggle({ ...r, task: { ...r.task!, done: true } })); }} remove={remove} edit={edit} step={step} />)}</Card> : <Card><Text style={s.note}>{tr('Trenutno ništa ne odgovara ovim pravilima.')}</Text></Card>}
        <View style={x.send}>{chosen.length > 0 && <Btn label={tr('Pošalji spisak')} onPress={() => { Share.share({ message: asText(rule.name, chosen, k => (k === today ? low(tr('Danas')) : dayMonth(k))) }).catch(() => {}); }} />}<Btn label={tr('Izmeni pravila')} onPress={() => pro('pametne')} /></View></> : <>
      {!tag && <AiTip name="plan" id={`${today} ${slotFor(now)}`} title={tr('Predlog plana')} auto={aiAuto} act={act} ask="Kako da rasporedim ostatak dana i sutra prema obavezama, vremenu i onome što znaš o meni?" />}
      {near.length > 0 && <View><Heading title={tr('Bliži se rok')} /><Card>{near.map(({ t: q }) => <Item key={q.id} r={{ id: `t${q.id}`, title: q.title, at: 0, task: q, sub: tr`zakazano ${dayMonth(q.date)}` }} toggle={toggle} remove={remove} edit={edit} step={step} />)}</Card></View>}
      {days.filter((d, i) => i < 2 || d.rows.length).map(d => (
        <View key={d.k}><Heading title={d.name} link={d.k === today && many ? tr('Više odjednom') : undefined} onLink={() => pro('vise')} />
          <Card>{d.rows.map(r => <Item key={r.id} r={r} past={d.k === today && !!r.time && r.at < t} toggle={toggle} remove={remove} edit={edit} step={step} />)}
            {!d.rows.length && <Text style={s.note}>{tr(tag ? 'Ništa na ovoj listi.' : 'Slobodan dan.')}</Text>}</Card></View>))}
      {later.length > 0 && <View><Heading title={tr('Kasnije')} /><Card>{later.map(q => <Item key={q.id} r={{ id: `t${q.id}`, title: q.title, at: 0, task: q, time: q.time, sub: repeating(q) ? `${dayMonth(q.date)}, ${low(repeatLabel(q))}` : dayMonth(q.date) }} toggle={toggle} remove={remove} edit={edit} step={step} />)}</Card></View>}</>}</>}
    </View>);
}
const x = sheet(() => ({ send: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 }, head: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 }, find: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' }, big: { flex: 1, color: C.text, fontFamily: F.head, fontSize: 32 }, bleed: { marginHorizontal: -18, marginBottom: 14, flexGrow: 0 }, chips: { gap: 8, paddingHorizontal: 18 },
  pro: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 44, borderRadius: 22, paddingHorizontal: 16, backgroundColor: C.raised }, proText: { color: C.text, fontFamily: F.strong, fontSize: 15 }, tag: { height: 22, borderRadius: 11, paddingHorizontal: 8, backgroundColor: C.lime, justifyContent: 'center' }, tagText: { color: C.ink, fontFamily: F.strong, fontSize: 12 } }));
