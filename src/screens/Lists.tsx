import { Share, Text, TextInput, View } from 'react-native';
import { Btn } from '../Page';
import { Pressable } from '../press';
import { dayMonth, inDays, parseSpecial, type Special, upcoming } from '../dates';
import { addItems, type Buy, splitItems } from '../shop';
import { C, F, sheet } from '../theme';
import { toastUndo } from '../toast';
import { AddBar, Card, Check, Chip, Lime, s } from '../ui';
import { useState } from 'react';
import { dayKey, weekdayName } from '../brief';
import { lang, tr } from '../i18n';
import { Icon } from '../icons';
import { askNotify } from '../notify';
import { Clock } from '../TaskSheet';
import { addGot, doneOn, dueOn, gotOn, type Habit, lastSeven, mark, needText, patchHabit, progress, readNeed, stepOf, streak } from '../navike';
import { WEEK } from '../repeat';
import { bought, type Bought, byShelf, KUPLJENO, NO_BOUGHT, suggest, unbought } from '../police';
import { useStored } from '../store';
import { type Bill, billFault, billSub, dueText, monthly, parseBill, sortBills } from '../racuni';

export function Shop({ list, set, cards }: { list: Buy[]; set: (f: (l: Buy[]) => Buy[]) => void; /** Klub kartice za kasu, kad postoje. */ cards?: () => void }) {
  const [log, setLog] = useStored<Bought>(KUPLJENO, NO_BOUGHT), now = new Date(), ideas = suggest(log, list, now);
  const left = list.filter(b => !b.done), done = list.filter(b => b.done), groups = byShelf(left), many = left.length >= 5 && groups.length > 1;
  const row = (b: Buy) => (
    <View key={b.id} style={s.item}><Text style={[s.itemText, { flex: 1 }, b.done && { color: C.soft, textDecorationLine: 'line-through' }]}>{b.title}</Text>
      <Pressable onPress={() => { set(l => l.filter(q => q.id !== b.id)); toastUndo(tr`Obrisano: ${b.title}`, () => set(l => [...l, b])); }} style={s.hit} accessibilityRole="button" accessibilityLabel={tr`Obriši: ${b.title}`}><Text style={s.sub}>{tr('Obriši')}</Text></Pressable>
      <Pressable onPress={() => { set(l => l.map(q => (q.id === b.id ? { ...q, done: !q.done } : q))); setLog(v => (b.done ? unbought : bought)(v, b.title, new Date())); }} style={s.hit} accessibilityRole="checkbox" accessibilityState={{ checked: b.done }} accessibilityLabel={b.title}>
        <Check on={b.done} /></Pressable></View>);
  return (
    <View>
      <AddBar label={tr('Nova stavka')} hint={tr('Dodaj: mleko, hleb i jaja')} onAdd={t => { const items = splitItems(t); if (items.length) set(l => addItems(l, items, Date.now())); return items.length > 0; }} />
      {ideas.length > 0 && <View style={x.ideas}><Text style={[s.sub, { width: '100%' }]}>{tr('Obično kupuješ')}</Text>{ideas.map(t => <Chip key={t} label={t} on={false} icon={<Icon name="plus" size={16} color={C.accent} />} onPress={() => set(l => addItems(l, [t], Date.now()))} />)}</View>}
      <Card>{many && !log.flat ? groups.map((g, i) => <View key={g.name}><Text style={[s.sub, i > 0 && { marginTop: 12 }]} accessibilityRole="header">{tr(g.name)}</Text>{g.items.map(row)}</View>) : left.map(row)}{!left.length && <Text style={s.note}>{done.length ? tr('Sve je kupljeno.') : tr('Spisak je prazan.')}</Text>}</Card>
      {(left.length > 0 || cards) && <View style={x.ideas}>{left.length > 0 && <Lime label={tr('Pošalji spisak')} onPress={() => { Share.share({ message: (many && !log.flat ? groups.flatMap(g => g.items) : left).map(b => `• ${b.title}`).join('\n') }).catch(() => {}); }} />}{many && <Chip label={tr('Po policama')} on={!log.flat} onPress={() => setLog(v => ({ ...v, flat: !v.flat }))} />}{cards && <Chip label={tr('Klub kartice')} on={false} icon={<Icon name="barkod" size={18} color={C.accent} />} onPress={cards} />}</View>}
      {done.length > 0 && <><Card>{done.map(row)}</Card>
        <Pressable onPress={() => { set(l => l.filter(b => !b.done)); toastUndo(tr('Kupljeno je obrisano.'), () => set(l => [...l, ...done])); }} accessibilityRole="button"><Text style={s.warn}>{tr('Obriši kupljeno')}</Text></Pressable></>}
    </View>);
}

export function Dates({ list, now, add, edit, contacts }: { contacts?: () => void; list: Special[]; now: Date; add: (d: Omit<Special, 'id'>) => void; edit: (d: Special) => void }) {
  const rows = upcoming(list, now);
  const blank = (title = ''): Special => ({ id: '', title, md: `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`, yearly: true });
  return (
    <View>
      <AddBar label={tr('Novi datum')} hint={tr('Dodaj: rođendan Ane 12. marta')} onAdd={t => { const d = parseSpecial(t, now); if (d) add(d); else edit(blank(t.trim())); return true; }} />
      <Card>{rows.map(({ s: d, key, days, detail }) => (
        <Pressable key={d.id} style={x.date} onPress={() => edit(d)} accessibilityRole="button" accessibilityHint={tr('Otvara izmenu')}>
          <View style={{ flex: 1 }}><Text style={s.itemText}>{d.title}</Text><Text style={s.sub}>{[dayMonth(key), detail].filter(Boolean).join(', ')}</Text></View>
          <Text style={x.days}>{inDays(days)}</Text></Pressable>))}
        {!rows.length && <Text style={s.note}>{tr('Dodaj rođendan, godišnjicu ili dan koji čekaš, na primer „odbrojavaj do 15. jula more".')}</Text>}</Card>
      {contacts && <View style={x.row}><Btn label={tr('Rođendani iz kontakata')} onPress={contacts} /></View>}
    </View>);
}
/** Kvačica za danas, poslednjih sedam dana i koliko dana zaredom. U spisku navika i prošli dani mogu da se dodirnu, a naziv otvara cilj. */
export function HabitRow({ h, now, set, drop, stats }: { h: Habit; now: Date; set: SetHabits; drop?: () => void; /** Statistika, uz Pro. */ stats?: () => void }) {
  const today = dayKey(now), on = doneOn(h, today), [open, setOpen] = useState(false), goal = h.on?.length ? 0 : h.goal ?? 7, [want, setWant] = useState(h.need ? `${String(h.need).replace('.', ',')}${h.unit ? ` ${h.unit}` : ''}` : ''), step = h.need ? stepOf(h.need) : 1, add = (n: number) => set(l => addGot(l, h.id, today, n));
  return (
    <View style={{ paddingVertical: open ? 8 : 0 }}><View style={x.habit}>
      <View style={{ flex: 1 }}><Pressable disabled={!drop} onPress={() => setOpen(!open)} accessibilityRole="button" accessibilityState={{ expanded: open }}><Text style={s.itemText}>{h.title}</Text><Text style={s.sub}>{!dueOn(h, today) && !on ? (streak(h, now) ? `${progress(h, now)}, ${tr('danas nije na redu')}` : tr('Danas nije na redu')) : progress(h, now)}</Text></Pressable>
        <View style={x.week}>{lastSeven(h, now).map(d => (drop ? <Pressable key={d.key} style={x.past} onPress={() => set(l => mark(l, h.id, d.key))} accessibilityRole="checkbox" accessibilityState={{ checked: d.on }} accessibilityLabel={`${h.title}, ${dayMonth(d.key)}`}><View style={[x.dot, x.big, d.on && { backgroundColor: C.accent }]} /><Text style={x.letter}>{weekdayName(new Date(`${d.key}T12:00:00`).getDay())[0]}</Text></Pressable> : <View key={d.key} style={[x.dot, d.on && { backgroundColor: C.accent }]} />))}</View></View>
      {h.need && !on ? <Pressable onPress={() => add(step)} style={x.need} accessibilityRole="button" accessibilityLabel={tr`${h.title}, dodaj ${step}`} accessibilityValue={{ text: needText(h, today) }}><Text style={x.needText} numberOfLines={1}>{needText({ ...h, unit: undefined }, today)}</Text><Icon name="plus" size={16} color={C.accent} /></Pressable> : <Pressable onPress={() => set(l => mark(l, h.id, today))} style={s.hit} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={h.title}><Check on={on} /></Pressable>}</View>
      {open && drop && <><Text style={s.sub}>{tr('Koliko puta nedeljno')}</Text><View style={x.goals}>{[1, 2, 3, 4, 5, 6, 7].map(n => <Pressable key={n} style={[x.goal, goal === n && { backgroundColor: C.lime }]} onPress={() => set(l => patchHabit(l, h.id, { goal: n === 7 ? undefined : n, on: undefined }))} accessibilityRole="radio" accessibilityState={{ checked: goal === n }} accessibilityLabel={n === 7 ? tr('Svaki dan') : `${n}`}><Text style={[s.itemText, goal === n && { color: C.ink }]}>{n}</Text></Pressable>)}</View>
        <Text style={[s.sub, { marginTop: 12 }]}>{tr('Ili samo ovih dana')}</Text><View style={x.goals}>{WEEK.map(d => { const sel = !!h.on?.includes(d); return <Pressable key={d} style={[x.goal, sel && { backgroundColor: C.lime }]} onPress={() => { const l = sel ? h.on!.filter(q => q !== d) : [...(h.on ?? []), d]; set(a => patchHabit(a, h.id, { on: l.length && l.length < 7 ? l : undefined, goal: undefined })); }} accessibilityRole="checkbox" accessibilityState={{ checked: sel }} accessibilityLabel={weekdayName(d)}><Text style={[s.itemText, sel && { color: C.ink }]}>{weekdayName(d)[0]}</Text></Pressable>; })}</View>
        <Text style={[s.sub, { marginTop: 12 }]}>{tr('Koliko dnevno')}</Text><View style={x.when2}><TextInput style={x.input} value={want} onChangeText={t => { setWant(t); const r = t.trim() ? readNeed(t) : { need: undefined, unit: undefined }; if (r) set(l => patchHabit(l, h.id, { need: r.need, unit: r.unit })); }} placeholder={tr('Na primer: 20 strana')} placeholderTextColor={C.soft} maxLength={20} accessibilityLabel={tr('Koliko dnevno')} />{!!h.need && gotOn(h, today) > 0 && <Chip raised label={`−${step}`} on={false} onPress={() => add(-step)} />}</View>
        <Text style={[s.sub, { marginTop: 12 }]}>{tr('Podseti me')}</Text><View style={x.when}>{h.at ? <><Clock value={h.at} set={at => set(l => l.map(q => (q.id === h.id ? { ...q, at } : q)))} /><Pressable onPress={() => set(l => l.map(({ at, ...q }) => (q.id === h.id || !at ? q : { ...q, at })))} style={s.hit} accessibilityRole="button" accessibilityLabel={tr`Bez podsetnika: ${h.title}`}><Icon name="zatvori" size={16} color={C.soft} /></Pressable></> : <Chip raised label={tr('Dodaj vreme')} on={false} onPress={() => { void askNotify().catch(() => {}); set(l => l.map(q => (q.id === h.id ? { ...q, at: '20:00' } : q))); }} />}</View>
        <View style={x.under}>{stats && <Pressable onPress={stats} style={s.hit} accessibilityRole="button" accessibilityLabel={tr`Istorija i statistika: ${h.title}`}><Text style={s.warn}>{tr('Istorija i statistika')}</Text></Pressable>}
          <Pressable onPress={drop} style={s.hit} accessibilityRole="button" accessibilityLabel={tr`Obriši: ${h.title}`}><Text style={[s.warn, { color: C.red }]}>{tr('Obriši')}</Text></Pressable></View></>}
    </View>);
}
type SetHabits = (f: (l: Habit[]) => Habit[]) => void;
export function Habits({ list, now, set, stats }: { list: Habit[]; now: Date; set: SetHabits; stats: (h: Habit) => void }) {
  return (
    <View>
      <AddBar label={tr('Nova navika')} hint={tr('Dodaj: čitanje 20 minuta')} tip={tr('Možeš da imaš najviše 30 navika.')} onAdd={t => { const title = t.trim().slice(0, 60); if (!title || list.length >= 30) return false; set(l => [...l, { id: `${Date.now()}`, title: title[0].toUpperCase() + title.slice(1), days: [] }]); return true; }} />
      <Card>{list.map(h => <HabitRow key={h.id} h={h} now={now} set={set} stats={() => stats(h)} drop={() => { set(l => l.filter(q => q.id !== h.id)); toastUndo(tr`Obrisano: ${h.title}`, () => set(l => [...l, h])); }} />)}
        {!list.length && <Text style={s.note}>{tr('Dodaj nešto što želiš da radiš svaki dan. Kvačica svakog dana produžava niz.')}</Text>}</Card>
    </View>);
}

export function BillRow({ b, now, paid, edit }: { b: Bill; now: Date; paid: () => void; edit: () => void }) {
  const late = b.due < dayKey(now);
  return (
    <View style={x.date}>
      <Pressable style={{ flex: 1, minHeight: 48, justifyContent: 'center' }} onPress={edit} accessibilityRole="button" accessibilityHint={tr('Otvara izmenu')}><Text style={s.itemText}>{b.title}</Text><Text style={s.sub}>{billSub(b)}</Text></Pressable>
      <Text style={[x.days, late && { color: C.red }]}>{dueText(b, now)}</Text>
      <Pressable onPress={paid} style={x.paid} accessibilityRole="button" accessibilityLabel={tr`Plaćeno: ${b.title}`}><Text style={x.paidText}>{tr('Plaćeno')}</Text></Pressable>
    </View>);
}
export function Bills({ list, now, set, edit, paid }: { list: Bill[]; now: Date; set: (f: (l: Bill[]) => Bill[]) => void; edit: (b: Bill) => void; paid: (b: Bill) => void }) {
  const rows = sortBills(list), sum = monthly(list), cur = list.at(-1)?.cur ?? (lang() === 'de' ? 'EUR' : lang() === 'hu' ? 'HUF' : 'RSD');
  return (
    <View>
      <AddBar label={tr('Novi račun')} hint={tr('Dodaj: struja 4500 din 15.')} tip={t => { const why = billFault(t); return list.length >= 100 ? tr('Spisak je pun. Obriši nešto staro.') : why === 'iznos' ? tr('Iznos mora da bude veći od nule, bez minusa.') : why === 'datum' ? tr('Taj datum ne postoji. Proveri dan i mesec.') : tr('Dodaj i iznos, na primer: struja 4500.'); }} onAdd={t => { const b = parseBill(t, now, cur); if (!b || list.length >= 100) return false; set(l => [...l, { ...b, id: `${Date.now()}` }]); return true; }} />
      {sum.length > 0 && <Card><Text style={s.sub}>{tr('Mesečno')}</Text><Text style={x.sum}>{sum.join(' + ')}</Text></Card>}
      <Card>{rows.map(b => <BillRow key={b.id} b={b} now={now} edit={() => edit(b)} paid={() => paid(b)} />)}
        {!rows.length && <Text style={s.note}>{tr('Dodaj račun ili pretplatu sa iznosom i danom u mesecu, pa stiže podsetnik pred rok.')}</Text>}</Card>
    </View>);
}
const x = sheet(() => ({ need: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, borderRadius: 22, paddingHorizontal: 14, backgroundColor: C.high }, needText: { color: C.text, fontFamily: F.strong, fontSize: 15 }, when2: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }, input: { flex: 1, height: 46, borderRadius: 23, paddingHorizontal: 16, backgroundColor: C.high, color: C.text, fontFamily: F.body, fontSize: 16 }, ideas: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 14 }, when: { flexDirection: 'row', alignItems: 'center', gap: 8, maxWidth: 220, marginTop: 8 }, under: { flexDirection: 'row', gap: 20 }, habit: { flexDirection: 'row', alignItems: 'center', minHeight: 68, gap: 4 }, week: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 5 }, dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: C.line }, big: { width: 18, height: 18, borderRadius: 9 }, past: { minWidth: 30, height: 46, alignItems: 'center', justifyContent: 'center', gap: 3 }, letter: { color: C.soft, fontFamily: F.body, fontSize: 12 }, goals: { flexDirection: 'row', gap: 6, marginTop: 8 }, goal: { flex: 1, maxWidth: 40, height: 40, borderRadius: 20, backgroundColor: C.high, alignItems: 'center', justifyContent: 'center' }, paid: { height: 40, borderRadius: 20, paddingHorizontal: 13, backgroundColor: C.high, justifyContent: 'center' }, paidText: { color: C.text, fontFamily: F.strong, fontSize: 14 }, sum: { color: C.accent, fontFamily: F.head, fontSize: 26, marginTop: 2 },
  row: { flexDirection: 'row', marginTop: 12 }, date: { flexDirection: 'row', alignItems: 'center', minHeight: 60, gap: 12 }, days: { color: C.accent, fontFamily: F.head, fontSize: 16 } }));
