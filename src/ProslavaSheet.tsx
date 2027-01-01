// Proslava: gosti, šta kad treba da se uradi, troškovi i koliko hrane.
import { useEffect, useState } from 'react';
import { Share, Text, View } from 'react-native';
import { type Task } from './brief';
import { dayMonth, daysTo, inDays } from './dates';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { Mesec } from './Mesec';
import { Fill } from './motion';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { addGuests, byDay, food, fresh, type Guest, inMonth, jobsAhead, type Kind, KINDS, parseCost, parseGuests, type Parties, type Party, sum, turnGuest } from './proslava';
import { type Currency, money } from './racuni';
import { C, F, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { AddBar, Card, Check, Chip, Heading, Lime, s } from './ui';

const SAY: Record<Guest['s'], string> = { pozvan: 'Čeka se', dolazi: 'Dolazi', ne: 'Ne dolazi' }, TABS = ['Gosti', 'Šta treba', 'Troškovi', 'Koliko hrane'];
const num = (n: number) => String(n).replace('.', ',');
export function ProslavaSheet({ open, close, now, value, set, cur, push }: { open: boolean; close: () => void; now: Date; value: Parties; set: (f: (v: Parties) => Parties) => void; cur: Currency; /** Poslovi kao obične obaveze. */ push: (l: Omit<Task, 'id'>[]) => void }) {
  const [at, setAt] = useState<string>(), [tab, setTab] = useState(0), [form, setForm] = useState<{ id?: string; kind: Kind; title: string; date: string } | null>(null), p = value.list.find(q => q.id === at);
  useEffect(() => { if (!open) { setAt(undefined); setForm(null); setTab(0); } }, [open]);
  const edit = (f: (p: Party) => Party) => set(v => ({ list: v.list.map(q => (q.id === at ? f(q) : q)) })), people = (n: number) => plural(n, 'osoba', 'osobe', 'osoba'), when = (k: string) => { const n = daysTo(k, now); return `${dayMonth(k)}${n >= 0 ? `, ${inDays(n)}` : ` ${k.slice(0, 4)}`}`; };
  if (form) return (
    <Page open={open} close={() => setForm(null)} form title={form.id ? form.title : tr('Nova proslava')}>
      {!form.id && <><Text style={f.label}>{tr('Šta slaviš')}</Text><View style={x.wrap}>{(Object.keys(KINDS) as Kind[]).map(k => <Chip key={k} label={tr(KINDS[k].name)} on={form.kind === k} onPress={() => setForm({ ...form, kind: k })} />)}</View></>}
      <Field label={tr('Naziv')} value={form.title} onChangeText={title => setForm({ ...form, title })} maxLength={60} placeholder={tr(KINDS[form.kind].name)} />
      <Text style={f.label}>{tr`Dan: ${dayMonth(form.date)}`}</Text><Mesec now={now} value={form.date} pick={date => setForm({ ...form, date })} />
      <View style={f.stack}><Lime wide label={tr('Sačuvaj')} onPress={() => { const title = form.title.trim() || tr(KINDS[form.kind].name); if (form.id) set(v => ({ list: v.list.map(q => (q.id === form.id ? { ...q, title, date: form.date } : q)) })); else { const id = `${Date.now()}`; set(v => ({ list: [...v.list, fresh(form.kind, title, form.date, id, tr)].slice(-40) })); setAt(id); setTab(0); } setForm(null); }} /></View>
    </Page>);
  if (!p) return (
    <Page open={open} close={close} title={tr('Proslava')}>
      {byDay(value, now).map(q => { const t = sum(q), left = q.jobs.filter(j => !j.on).length; return <Card key={q.id}><Pressable onPress={() => { setAt(q.id); setTab(0); }} style={x.row} accessibilityRole="button"><View style={{ flex: 1 }}><Text style={s.title}>{q.title}</Text><Text style={s.sub}>{[when(q.date), tr`dolazi ${t.yes}`, left ? tr`ostalo poslova: ${left}` : ''].filter(Boolean).join(', ')}</Text></View><Icon name="strelica" size={18} color={C.soft} /></Pressable></Card>; })}
      {!value.list.length && <Card><Text style={s.text}>{tr('Rođendan, slava ili svadba: ko dolazi, šta kad treba da se uradi i koliko košta. Spisak poslova se sastavi sam.')}</Text></Card>}
      <View style={f.row}><Lime label={tr('Nova proslava')} onPress={() => setForm({ kind: 'rodjendan', title: '', date: inMonth(now) })} /></View>
    </Page>);
  const t = sum(p), jobs = jobsAhead(p, now), past = daysTo(p.date, now) < 0;
  return (
    <Page open={open} close={() => setAt(undefined)} title={p.title}>
      <Card><Text style={s.sub}>{when(p.date)}</Text><Text style={x.big}>{tr`Dolazi ${people(t.yes)}`}</Text><Text style={s.sub}>{[tr`Čeka se: ${t.wait}`, t.cost ? tr`Trošak: ${money(t.cost, cur)}` : ''].filter(Boolean).join(', ')}</Text></Card>
      <View style={[x.wrap, { marginTop: 14 }]} accessibilityRole="tablist">{TABS.map((n, i) => <Chip key={n} label={tr(n)} on={i === tab} onPress={() => setTab(i)} />)}</View>
      <View style={{ height: 14 }} />
      {tab === 0 && <><AddBar key="gost" label={tr('Novi gosti')} hint={tr('Dodaj: Petrovići 4, Ana, Marko')} onAdd={q => { const l = parseGuests(q); if (!l.length) return false; const n = Date.now(); edit(v => addGuests(v, l, n)); return true; }} />
        {p.guests.length > 0 && <Card>{p.guests.map(g => <View key={g.id} style={x.row}><Pressable onPress={() => edit(v => turnGuest(v, g.id))} style={{ flex: 1, paddingVertical: 8 }} accessibilityRole="button" accessibilityHint={tr('Menja odgovor gosta')}><Text style={[s.itemText, g.s === 'ne' && { color: C.soft }]}>{g.name}{g.n > 1 ? ` ${g.n}` : ''}</Text><Text style={[s.sub, g.s === 'dolazi' && { color: C.good }]}>{tr(SAY[g.s])}</Text></Pressable>
          <Pressable onPress={() => { edit(v => ({ ...v, guests: v.guests.filter(q => q.id !== g.id) })); toastUndo(tr`Obrisano: ${g.name}`, () => edit(v => ({ ...v, guests: [...v.guests, g] }))); }} style={s.hit} accessibilityRole="button" accessibilityLabel={tr`Obriši: ${g.name}`}><Icon name="zatvori" size={18} color={C.soft} /></Pressable></View>)}</Card>}
        <Text style={f.note}>{p.guests.length ? tr('Dodirni ime kad neko odgovori.') : tr('Broj uz ime je koliko ih dolazi.')}</Text>
        {!past && <View style={f.row}><Btn label={tr('Pošalji pozivnicu')} onPress={() => { Share.share({ message: tr`Pozivam te: ${p.title}, ${dayMonth(p.date)}. Javi mi da li dolaziš i koliko vas je.` }).catch(() => {}); }} /></View>}</>}
      {tab === 1 && <><AddBar key="posao" label={tr('Novi posao')} hint={tr('Dodaj: pozajmi stolice')} onAdd={q => { const n = q.trim().slice(0, 80); if (!n) return false; edit(v => ({ ...v, jobs: [...v.jobs, { t: n[0].toUpperCase() + n.slice(1), d: 1 }].slice(0, 60) })); return true; }} />
        <View style={[x.track, { marginTop: 14 }]}><Fill style={x.fill} part={p.jobs.length ? p.jobs.filter(j => j.on).length / p.jobs.length : 0} /></View>
        <Card>{[...jobs.map(j => ({ ...j, on: false })), ...p.jobs.flatMap((j, i) => (j.on ? [{ t: j.t, i, date: '', late: false, on: true }] : []))].map(j => <Pressable key={j.i} onPress={() => edit(v => ({ ...v, jobs: v.jobs.map((q, i) => (i === j.i ? { ...q, on: !q.on } : q)) }))} style={x.row} accessibilityRole="checkbox" accessibilityState={{ checked: j.on }}><View style={{ flex: 1, paddingVertical: 8 }}><Text style={[s.itemText, j.on && { color: C.soft }]}>{j.t}</Text>{!j.on && !past && <Text style={[s.sub, j.late && { color: C.warn }]}>{j.late ? tr('Već je vreme') : tr`do ${dayMonth(j.date)}`}</Text>}</View><Check on={j.on} /></Pressable>)}</Card>
        {jobs.length > 0 && !past && <View style={f.row}><Btn label={tr('Upiši u obaveze')} onPress={() => { push(jobs.map(j => ({ title: `${j.t} (${p.title})`.slice(0, 200), date: j.date, done: false }))); toast(tr`Dodato u obaveze: ${jobs.length}`); }} /></View>}</>}
      {tab === 2 && <><AddBar key="trosak" label={tr('Novi trošak')} hint={tr('Dodaj: torta 5000')} tip={tr('Napiši šta i koliko, na primer: torta 5000.')} onAdd={q => { const c = parseCost(q); if (!c) return false; const id = `${Date.now()}`; edit(v => ({ ...v, costs: [...v.costs, { id, ...c }].slice(0, 200) })); return true; }} />
        {p.costs.length > 0 && <Card>{p.costs.map(c => <View key={c.id} style={x.row}><Pressable onPress={() => edit(v => ({ ...v, costs: v.costs.map(q => (q.id === c.id ? { ...q, paid: !q.paid } : q)) }))} style={{ flex: 1, paddingVertical: 8 }} accessibilityRole="checkbox" accessibilityState={{ checked: !!c.paid }}><Text style={s.itemText}>{c.t}</Text><Text style={[s.sub, c.paid && { color: C.good }]}>{`${money(c.sum, cur)}, ${c.paid ? tr('plaćeno') : tr('nije plaćeno')}`}</Text></Pressable>
          <Pressable onPress={() => { edit(v => ({ ...v, costs: v.costs.filter(q => q.id !== c.id) })); toastUndo(tr`Obrisano: ${c.t}`, () => edit(v => ({ ...v, costs: [...v.costs, c] }))); }} style={s.hit} accessibilityRole="button" accessibilityLabel={tr`Obriši: ${c.t}`}><Icon name="zatvori" size={18} color={C.soft} /></Pressable></View>)}</Card>}
        <Card><Text style={s.sub}>{tr('Ukupno')}</Text><Text style={x.big}>{money(t.cost, cur)}</Text><Text style={s.sub}>{[tr`Plaćeno: ${money(t.paid, cur)}`, t.each ? tr`po osobi ${money(Math.round(t.each), cur)}` : ''].filter(Boolean).join(', ')}</Text></Card></>}
      {tab === 3 && <>{t.yes > 0 ? <Card>{food(t.yes).map(q => <View key={q.t} style={x.row}><Text style={[s.itemText, { flex: 1 }]}>{tr(q.t)}</Text><Text style={x.num}>{`${num(q.n)} ${q.u}`}</Text></View>)}</Card> : <Card><Text style={s.text}>{tr('Kad neko potvrdi da dolazi, ovde piše koliko hrane treba.')}</Text></Card>}
        <Text style={f.note}>{tr('Gruba mera za ceo obrok odraslih. Ako ima više jela ili dece, treba manje.')}</Text></>}
      <View style={f.row}><Btn label={tr('Izmeni')} onPress={() => setForm({ id: p.id, kind: p.kind, title: p.title, date: p.date })} /><Btn red label={tr('Obriši')} onPress={() => { set(v => ({ list: v.list.filter(q => q.id !== p.id) })); setAt(undefined); toastUndo(tr`Obrisano: ${p.title}`, () => set(v => ({ list: [...v.list, p] }))); }} /></View>
    </Page>);
}
const x = sheet(() => ({ wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 }, big: { color: C.text, fontFamily: F.head, fontSize: 26, lineHeight: 34 }, num: { color: C.text, fontFamily: F.head, fontSize: 18 }, track: { height: 8, borderRadius: 4, backgroundColor: C.high, overflow: 'hidden' }, fill: { height: 8, borderRadius: 4, backgroundColor: C.lime } }));
