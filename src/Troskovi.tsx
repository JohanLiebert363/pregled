// Troškovi: spisak u Obavezama, izmena, mesečni limit i kartica na pregledu. Uz Pro se plaćanja iz poruka banke upišu sama.
import { useEffect, useRef, useState } from 'react';
import { AppState, Platform, ScrollView, Text, View } from 'react-native';
import { addDays, atTime, dayKey, dayName } from './brief';
import { dayMonth, MONTHS } from './dates';
import { Icon } from './icons';
import { Count, Fill } from './motion';
import { askNotify } from './notify';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { TextInput } from './TextInput';
import { CURRENCIES, money, readAmount } from './racuni';
import type { Settings } from './store';
import { notesAllowed, notesInfo, notesSettings, notesSupported, notesTurn } from './telefon';
import { C, F, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { sharePdf } from './pdf';
import { addSpend, byDay, type Cat, CATS, type Groups, groupsOf, leftOf, leftText, type Limit, monthOf, parseSpend, reportHtml, type Spend } from './troskovi';
import { AddBar, Card, Chip, Heading, Lime, s, Toggle } from './ui';
import { low, tr } from './i18n';

type SetSpends = (f: (l: Spend[]) => Spend[]) => void;
const catName = (c: Spend['cat']) => tr(CATS.find(([k]) => k === c)![1]), monthName = (key: string) => tr(MONTHS[+key.slice(5) - 1]);
const when = (key: string, now: Date) => (key === dayKey(now) ? tr('Danas') : key === dayKey(addDays(now, -1)) ? tr('Juče') : dayMonth(key));

export function Spends({ list, set, now, limit, groups, plus, plans, edit, setup, older, bank }: { older: () => void; /** Uvoz izvoda iz banke. */ bank: () => void; list: Spend[]; set: SetSpends; now: Date; limit: Limit; groups: Groups; plus: boolean; plans: () => void; edit: (s: Spend) => void; setup: () => void }) {
  const [ago, setAgo] = useState(0), grouped = plus && Object.values(groups).some(n => n > 0), cur = limit.amount > 0 || grouped ? limit.cur : undefined, m = monthOf(list, now, ago, cur), left = plus && !ago ? leftOf(m, limit, now) : null, diff = Math.round(m.total - m.before), cats = groupsOf(m, plus ? groups : {}, limit.cur);
  const pdf = () => { const title = `${tr('Troškovi')}, ${monthName(m.key)} ${m.key.slice(0, 4)}`; sharePdf(reportHtml(list, m, title, catName), title).catch(e => { console.warn('PDF', e instanceof Error ? e.message : e); toast(tr('PDF nije napravljen. Probaj ponovo.')); }); };
  return (
    <View>
      <AddBar label={tr('Novi trošak')} hint={tr('Dodaj: kafa 250')} tip={tr('Dodaj i iznos, na primer: kafa 250.')} onAdd={t => { const p = parseSpend(t, now, list.at(-1)?.cur); if (!p) return false; setAgo(0); set(l => addSpend(l, { ...p, id: `${Date.now()}` })); return true; }} />
      {list.length > 0 && <View style={x.months} accessibilityRole="tablist">{[0, 1].map(n => <Chip key={n} label={n ? tr('Prošli mesec') : tr('Ovaj mesec')} on={ago === n} onPress={() => (n && !plus ? plans() : setAgo(n))} />)}<Chip label={tr('Bilans')} on={false} onPress={older} /></View>}
      <Card><Text style={s.sub}>{tr`Potrošeno, ${monthName(m.key)}`}</Text><Count style={x.sum} n={m.total} say={n => money(n === m.total ? n : Math.round(n), m.cur)} />
        {m.others.length > 0 && <Text style={s.sub}>{tr`i još ${m.others.join(' + ')}`}</Text>}
        {left && <><View style={x.track}><Fill style={[x.fill, left.left <= 0 && { backgroundColor: C.red }]} part={left.part} /></View><Text style={s.text}>{leftText(left, m.cur)}</Text></>}
        {plus && m.before > 0 && diff !== 0 && <Text style={s.text}>{diff > 0 ? tr`${money(diff, m.cur)} više nego do ovog dana prethodnog meseca.` : tr`${money(-diff, m.cur)} manje nego do ovog dana prethodnog meseca.`}</Text>}
        <View style={{ flexDirection: 'row', marginTop: 12 }}><Btn inset label={!plus ? tr('Limit i plaćanja sa kartice, uz Pro') : limit.amount > 0 || grouped ? tr('Limit i plaćanja sa kartice') : tr('Postavi mesečni limit')} onPress={plus ? setup : plans} /></View>
        {plus && m.total > 0 && <View style={{ flexDirection: 'row', marginTop: 8 }}><Btn inset label={tr('Izveštaj u PDF-u')} onPress={pdf} /></View>}</Card>
      {plus && cats.length > 0 && <View><Heading title={tr('Na šta ide')} /><Card>{cats.map(c => <View key={c.cat} style={x.cat} accessible accessibilityLabel={`${catName(c.cat)}: ${c.limit ? tr`${money(c.sum, m.cur)} od ${money(c.limit, m.cur)}` : money(c.sum, m.cur)}`}>
        <View style={x.line}><Text style={[s.itemText, { flex: 1 }]}>{catName(c.cat)}</Text><Text style={[x.amount, c.over && { color: C.red }]}>{c.limit ? tr`${money(c.sum, m.cur)} od ${money(c.limit, m.cur)}` : money(c.sum, m.cur)}</Text></View><View style={x.track}><Fill style={[x.fill, c.over && { backgroundColor: C.red }]} part={Math.max(0.02, c.part)} /></View></View>)}</Card></View>}
      {!plus && m.cats.length > 1 && <Card><Text style={s.title}>{tr('Vidi na šta ti ide novac')}</Text><Text style={s.text}>{tr('Pro deli troškove po grupama, čuva mesečni limit i sam upisuje plaćanja iz poruka banke.')}</Text><View style={{ flexDirection: 'row', marginTop: 14 }}><Lime label={tr('Pogledaj planove')} onPress={plans} /></View></Card>}
      {byDay(plus ? list.filter(q => q.date.startsWith(m.key)) : list).map(d => <View key={d.key}><Heading title={when(d.key, now)} /><Card>{d.rows.map(q => (
        <Pressable key={q.id} style={x.row} onPress={() => edit(q)} accessibilityRole="button" accessibilityHint={tr('Otvara izmenu')}><View style={{ flex: 1 }}><Text style={s.itemText}>{q.title}</Text><Text style={s.sub}>{[catName(q.cat), q.auto && low(tr('Iz poruke')), q.bill && low(tr('Račun'))].filter(Boolean).join(', ')}</Text></View><Text style={x.amount}>{money(q.amount, q.cur)}</Text></Pressable>))}</Card></View>)}
      <View key="banka" style={{ flexDirection: 'row', marginTop: 16 }}><Btn label={tr('Uvezi izvod iz banke')} onPress={bank} /></View>
      {!list.length && <Card><Text style={s.note}>{tr('Upiši na šta je otišlo i koliko, na primer „gorivo 5000 juče“. Troškovi ostaju na telefonu.')}</Text></Card>}
    </View>);
}
export const dropSpend = (set: SetSpends, q: Spend) => { set(l => l.filter(v => v.id !== q.id)); toastUndo(tr`Obrisano: ${q.title}`, () => set(l => addSpend(l, q))); };

export function SpendSheet({ value, close, now, save, remove }: { value: Spend | null; close: () => void; now: Date; save: (s: Spend) => void; remove: (s: Spend) => void }) {
  const [q, setQ] = useState<Spend | null>(value), [sum, setSum] = useState(''), [bad, setBad] = useState('');
  useEffect(() => { if (value) { setQ(value); setSum(`${value.amount}`.replace('.', ',')); setBad(''); } }, [value]);
  if (!q) return null;
  const patch = (p: Partial<Spend>) => setQ({ ...q, ...p }), today = dayKey(now), move = (n: number) => { const k = dayKey(addDays(new Date(atTime(q.date, '12:00')), n)); if (k <= today) patch({ date: k }); };
  const done = () => { const title = q.title.trim(), amount = readAmount(sum); if (!title) return setBad(tr('Upiši naziv.')); if (!amount) return setBad(tr('Iznos nije ispravan.')); save({ ...q, title, amount }); close(); };
  return (
    <Page form open={!!value} close={close} title={tr('Izmeni trošak')}>
      <Field label={tr('Naziv')} value={q.title} onChangeText={title => patch({ title })} maxLength={60} />
      <Field label={tr('Iznos')} value={sum} onChangeText={setSum} keyboardType="decimal-pad" maxLength={14} />
      <Money cur={q.cur} pick={cur => patch({ cur })} />
      <Text style={f.label}>{tr('Dan')}</Text><View style={x.step}><Btn label="−" onPress={() => move(-1)} /><Text style={[f.text, { flex: 1, textAlign: 'center' }]}>{q.date >= dayKey(addDays(now, -1)) ? when(q.date, now) : `${dayName(q.date)}, ${dayMonth(q.date)}`}</Text><View style={q.date >= today && { opacity: 0.35 }}><Btn label="+" onPress={() => move(1)} /></View></View>
      <Text style={f.label}>{tr('Grupa')}</Text><View style={x.wrap}>{CATS.map(([k, l]) => <Chip key={k} label={tr(l)} on={q.cat === k} onPress={() => patch({ cat: k })} />)}</View>
      {!!bad && <Text style={f.bad}>{bad}</Text>}
      <View style={f.stack}><Lime wide label={tr('Sačuvaj')} onPress={done} /><Btn wide red label={tr('Obriši')} onPress={() => { remove(q); close(); }} /></View>
    </Page>);
}
const Money = ({ cur, pick }: { cur: Limit['cur']; pick: (c: Limit['cur']) => void }) => <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }} contentContainerStyle={{ gap: 8 }} keyboardShouldPersistTaps="handled">{CURRENCIES.map(c => <Chip key={c} label={c} on={cur === c} onPress={() => pick(c)} />)}</ScrollView>;

/** Limit i plaćanja sa kartice. */
export function LimitSheet({ open, close, value, set, cur }: { open: boolean; close: () => void; value: Settings; set: (f: (s: Settings) => Settings) => void; /** Valuta u kojoj se već troši. */ cur: Limit['cur'] }) {
  const [sum, setSum] = useState(''), [c, setC] = useState(cur), [per, setPer] = useState<Partial<Record<Cat, string>>>({}), [bad, setBad] = useState(''), [allowed, setAllowed] = useState(notesAllowed), [went, setWent] = useState(false), want = useRef(false);
  useEffect(() => { if (open) { const l = value.limit; setSum(l.amount > 0 ? `${l.amount}`.replace('.', ',') : ''); const has = Object.entries(value.grupe).filter(([, n]) => n > 0); setPer(Object.fromEntries(has.map(([k, n]) => [k, `${n}`.replace('.', ',')]))); setC(l.amount > 0 || has.length ? l.cur : cur); setBad(''); setWent(false); } }, [open]);
  const start = async () => { notesTurn(value.poruke, true); const ok = await askNotify().catch(() => false); set(v => ({ ...v, banka: true, notify: ok || v.notify })); };
  useEffect(() => { if (!open) return; const look = () => { const ok = notesAllowed(); setAllowed(ok); if (ok && want.current) { want.current = false; void start(); } }; look(); const sub = AppState.addEventListener('change', st => { if (st === 'active') look(); }); return () => sub.remove(); }, [open, value.poruke]);
  const turn = (on: boolean) => { if (!on) { want.current = false; notesTurn(value.poruke, false); set(v => ({ ...v, banka: false })); } else if (notesAllowed()) void start(); else { want.current = true; setWent(true); notesSettings(); } };
  const save = () => { const amount = sum.trim() ? readAmount(sum) : 0; if (amount === undefined) return setBad(tr('Iznos nije ispravan.')); const grupe: Groups = {}; for (const [k, l] of CATS) { const t = per[k]?.trim(); if (!t) continue; const n = readAmount(t); if (!n) return setBad(tr`Iznos nije ispravan: ${tr(l)}`); grupe[k] = n; } set(v => ({ ...v, limit: { amount, cur: c }, grupe })); close(); }, on = value.banka && allowed;
  return (
    <Page open={open} close={close} title={tr('Limit i kartica')}>
      <Field label={tr('Mesečni limit')} value={sum} onChangeText={t => { setSum(t); setBad(''); }} keyboardType="decimal-pad" maxLength={14} placeholder={tr('Na primer: 60000')} />
      <Money cur={c} pick={setC} /><Text style={f.note}>{tr('Na pregledu vidiš koliko je ostalo i koliko je to dnevno. Kad pređeš 80% ili ceo limit zbog plaćanja karticom, stiže obaveštenje. Prazno polje isključuje limit.')}</Text>
      <Text style={f.h}>{tr('Limit po grupama')}</Text><Text style={f.note}>{tr('Upiši samo za grupe koje želiš da pratiš. Kad pređeš limit, grupa postane crvena.')}</Text>
      {CATS.map(([k, l]) => <View key={k} style={x.group}><Text style={[f.text, { flex: 1 }]}>{tr(l)}</Text><TextInput style={[f.input, x.per]} value={per[k] ?? ''} onChangeText={t => { setPer(p => ({ ...p, [k]: t })); setBad(''); }} keyboardType="decimal-pad" maxLength={14} placeholder="0" placeholderTextColor={C.soft} accessibilityLabel={tr`Limit za: ${tr(l)}`} /></View>)}
      {!!bad && <Text style={f.bad}>{bad}</Text>}<View style={f.row}><Lime label={tr('Sačuvaj limit')} onPress={save} /></View>
      <Text style={f.h}>{tr('Plaćanja sa kartice')}</Text>
      <Text style={[f.text, { marginTop: 10 }]}>{tr('Kad platiš karticom i stigne poruka banke, Google Wallet-a ili Samsung Wallet-a, Pregled sam upiše iznos i prodavnicu.')}</Text>
      {!notesSupported ? <Text style={f.note}>{Platform.OS === 'ios' ? tr('iPhone ne dozvoljava aplikacijama da čitaju poruke i obaveštenja drugih aplikacija. Ovo radi samo na Androidu.') : tr('Ovo radi samo u instaliranoj aplikaciji na Androidu.')}</Text> : <>
        <View style={[f.between, { marginTop: 10 }]}><Text style={f.text}>{tr('Upisuj plaćanja sama')}</Text><Toggle label={tr('Upisuj plaćanja sama')} value={on} onChange={turn} /></View>
        {!on && went && !allowed && <><Text style={f.note}>{tr('U Android podešavanjima koja su se otvorila uključi „Pregled“, pa se vrati ovde.')}</Text>
          <Text style={f.note}>{tr('Ako Android kaže da je podešavanje ograničeno: otvori podatke o aplikaciji, dodirni tri tačke gore desno, izaberi „Dozvoli ograničena podešavanja“, pa pokušaj ponovo.')}</Text>
          <View style={f.row}><Btn label={tr('Otvori podatke o aplikaciji')} onPress={() => { notesInfo(); }} /><Btn label={tr('Pokušaj ponovo')} onPress={() => { want.current = true; notesSettings(); }} /></View></>}
        <Text style={f.note}>{tr('Sve se čita na telefonu, bez AI-ja i bez interneta. Tekst poruke se odmah briše, a ostaju samo iznos, prodavnica i dan. Banke pišu različito, pa povremeno proveri da li je sve tačno.')}</Text></>}
    </Page>);
}

/** Na pregledu, kad postoji limit. */
export function SpendCard({ list, limit, now, open }: { list: Spend[]; limit: Limit; now: Date; open: () => void }) {
  const m = monthOf(list, now, 0, limit.cur), l = leftOf(m, limit, now); if (!l) return null;
  return <View><Heading title={tr('Troškovi')} link={tr('Svi troškovi')} onLink={open} /><Card><View style={x.line}><Icon name="novac" color={l.left > 0 ? C.accent : C.red} /><Text style={[s.title, { flex: 1 }]}>{tr`${money(m.total, m.cur)} od ${money(limit.amount, limit.cur)}`}</Text></View>
    <View style={x.track}><Fill style={[x.fill, l.left <= 0 && { backgroundColor: C.red }]} part={l.part} /></View><Text style={s.text}>{leftText(l, m.cur)}</Text></Card></View>;
}
const x = sheet(() => ({
  group: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10 }, per: { width: 140, textAlign: 'right' }, months: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 }, sum: { color: C.text, fontFamily: F.head, fontSize: 38, lineHeight: 46, marginTop: 2 }, line: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  track: { height: 8, borderRadius: 4, backgroundColor: C.line, marginTop: 10, marginBottom: 6, overflow: 'hidden' }, fill: { height: 8, borderRadius: 4, backgroundColor: C.accent }, cat: { paddingVertical: 8 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 60, gap: 12 }, amount: { color: C.text, fontFamily: F.head, fontSize: 16 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, step: { flexDirection: 'row', alignItems: 'center', gap: 10 },
}));
