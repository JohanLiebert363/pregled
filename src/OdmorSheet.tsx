// Godišnji odmor: koliko je dana ostalo, praznici i kako da se spoje.
import { useEffect, useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { dayKey, weekdayName } from './brief';
import { dayMonth, findDate } from './dates';
import { daysTo } from './dokumenta';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { Mesec } from './Mesec';
import { type Away, ahead, book, bridges, cost, keyFor, LANDS, type Leave, left, nextAway, ownDay, used, whole } from './odmor';
import { toSerbian } from './govor';
import { Btn, f, Page } from './Page';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { AddBar, Card, Chip, Heading, Lime, s } from './ui';

/** Godina se piše samo kad nije ova. */
const on = (k: string) => (k.slice(0, 4) === `${new Date().getFullYear()}` ? dayMonth(k) : `${dayMonth(k)} ${k.slice(0, 4)}`), span = (a: string, b: string) => (a === b ? on(a) : `${a.slice(0, 4) === b.slice(0, 4) ? dayMonth(a) : on(a)} - ${on(b)}`), wd = (k: string) => { const [y, m, d] = k.split('-').map(Number); return weekdayName(new Date(y, m - 1, d).getDay()); };
const SIZES: [number[], string][] = [[[1], 'Jedan dan'], [[2, 3], 'Dva ili tri'], [[4, 5], 'Četiri ili pet']];
export function OdmorSheet({ open, close, now, value, set }: { open: boolean; close: () => void; now: Date; value: Leave; set: (f: (v: Leave) => Leave) => void }) {
  const [add, setAdd] = useState<{ from: string; to: string; end: boolean } | null>(null), [setup, setSetup] = useState(false), [size, setSize] = useState(0), today = dayKey(now), year = +today.slice(0, 4);
  useEffect(() => { if (!open) { setAdd(null); setSetup(false); } }, [open]);
  const best = useMemo(() => (open && value.land !== null ? bridges(value, now, SIZES[size][0]) : []), [open, value, size, today]), days = (n: number) => plural(n, 'dan', 'dana', 'dana'), rest = left(value, year), next = nextAway(value, now), plan = value.list.filter(a => a.to >= today);
  const take = (a: Away) => { const had = value.list; set(v => book(v, a)); toastUndo(tr`Odmor: ${span(a.from, a.to)}`, () => set(v => ({ ...v, list: had }))); };
  const first = value.land === null;
  if (first || setup) return (
    <Page open={open} close={first ? close : () => setSetup(false)} title={tr('Godišnji odmor')}>
      <Text style={f.label}>{tr('Čije praznike da računam')}</Text>
      <View style={x.wrap}>{LANDS.map(([k, n]) => <Chip key={n} label={tr(n)} on={value.land === k} onPress={() => set(v => ({ ...v, land: k }))} />)}</View>
      {!first && <><Text style={f.label}>{tr('Dana odmora u godini')}</Text>
        <View style={x.step}><Btn label="−" onPress={() => set(v => ({ ...v, days: Math.max(0, v.days - 1) }))} /><Text style={x.big} accessibilityLiveRegion="polite">{value.days}</Text><Btn label="+" onPress={() => set(v => ({ ...v, days: Math.min(99, v.days + 1) }))} /></View>
        <Text style={f.note}>{tr('Saberi i dane koji su ostali od prošle godine.')}</Text>
        <View style={[x.wrap, { marginTop: 14 }]}><Chip label={tr('Radim i subotom')} on={!!value.sat} onPress={() => set(v => ({ ...v, sat: !v.sat }))} /></View>
        <View style={f.stack}><Lime wide label={tr('Sačuvaj')} onPress={() => setSetup(false)} /></View></>}
    </Page>);
  if (add) { const n = cost(value, add.from, add.to), w = whole({ ...value, list: [...value.list, { id: '', from: add.from, to: add.to }] }, add.from, add.to); return (
    <Page open={open} close={() => setAdd(null)} form title={tr('Novi odmor')}>
      <View style={x.wrap}><Chip label={tr`Od: ${dayMonth(add.from)}`} on={!add.end} onPress={() => setAdd({ ...add, end: false })} /><Chip label={tr`Do: ${dayMonth(add.to)}`} on={add.end} onPress={() => setAdd({ ...add, end: true })} /></View>
      <View style={{ marginTop: 14 }}><Mesec key={`${add.end}`} now={now} value={add.end ? add.to : add.from} pick={k => setAdd(add.end ? (k < add.from ? { from: k, to: k, end: true } : { ...add, to: k }) : { from: k, to: k > add.to ? k : add.to, end: true })} /></View>
      <Card><Text style={s.title}>{tr`Troši ${days(n)} odmora`}</Text><Text style={s.sub}>{tr`Slobodno zaredom: ${days(w.n)}, ${span(w.from, w.to)}`}</Text>{n > left(value, +add.from.slice(0, 4)) && <Text style={[s.sub, { color: C.warn }]}>{tr('To je više nego što je ostalo.')}</Text>}</Card>
      <View style={f.stack}><Lime wide label={tr('Sačuvaj')} onPress={() => { take({ id: `${Date.now()}`, from: add.from, to: add.to }); setAdd(null); }} /></View>
    </Page>); }
  return (
    <Page open={open} close={close} title={tr('Godišnji odmor')}>
      <Card><Text style={s.sub}>{tr`Ostalo za ${year}. godinu`}</Text><Text style={[x.big, rest < 0 && { color: C.warn }]}>{days(rest)}</Text><Text style={s.sub}>{tr`Iskorišćeno i zakazano: ${used(value, year)} od ${value.days}`}</Text>
        {next && <Text style={[s.text, { marginTop: 8 }]}>{next.from <= today ? tr`Odmor traje do ${dayMonth(next.to)}.` : tr`Do odmora: ${days(daysTo({ until: next.from }, now))}`}</Text>}</Card>
      <View style={f.row}><Lime label={tr('Novi odmor')} onPress={() => setAdd({ from: today, to: today, end: false })} /><Btn label={tr('Podesi')} onPress={() => setSetup(true)} /></View>
      {plan.length > 0 && <><Heading title={tr('Zakazano')} /><Card>{plan.map(a => <View key={a.id} style={[s.item, x.item]}><View style={{ flex: 1 }}><Text style={s.itemText}>{span(a.from, a.to)}</Text><Text style={s.sub}>{tr`Troši ${days(cost(value, a.from, a.to))} odmora`}</Text></View><Pressable style={s.hit} onPress={() => { set(v => ({ ...v, list: v.list.filter(q => q.id !== a.id) })); toastUndo(tr`Obrisano: ${span(a.from, a.to)}`, () => set(v => book(v, a))); }} accessibilityRole="button" accessibilityLabel={tr`Obriši: ${span(a.from, a.to)}`}><Icon name="zatvori" size={18} color={C.soft} /></Pressable></View>)}</Card></>}
      <Heading title={tr('Spoji dane')} /><View style={[x.wrap, { marginTop: 10 }]}>{SIZES.map(([, n], i) => <Chip key={n} label={tr(n)} on={i === size} onPress={() => setSize(i)} />)}</View>
      {best.length ? <Card>{best.map(b => <View key={b.from} style={[s.item, x.item]}><View style={{ flex: 1 }}><Text style={s.itemText}>{tr`${days(b.cost)} za ${days(b.n)}`}</Text><Text style={s.sub}>{[span(b.from, b.to), b.from === b.to ? wd(b.from) : '', b.why].filter(Boolean).join(', ')}</Text></View><Btn inset label={tr('Uzmi')} onPress={() => take({ id: `${Date.now()}`, from: b.from, to: b.to })} /></View>)}</Card> : <Text style={[f.note, { marginTop: 12 }]}>{rest <= 0 ? tr('Dani za ovu godinu su potrošeni.') : tr('Nema praznika koji se ovako spaja. Probaj sa više dana.')}</Text>}
      <Heading title={tr('Neradni dani')} />
      <View style={{ marginTop: 10 }}><AddBar label={tr('Svoj neradni dan')} hint={tr('Dodaj: slava 19. decembra')} tip={tr('Napiši naziv i datum, na primer: slava 19. decembra.')} onAdd={t => { const q = findDate(` ${toSerbian(t)} `), name = q?.rest.replace(/\s+/g, ' ').replace(/^[\s,.:]+|[\s,.:]+$/g, ''); if (!q || !name) return false; const date = keyFor(q.d, q.m, q.year, now), title = name[0].toUpperCase() + name.slice(1); set(v => ownDay(v, { date, name: title })); toast(tr`Neradni dan: ${title}, ${dayMonth(date)}`); return true; }} /></View>
      <Card>{ahead(value, now).map(h => <View key={h.date} style={[s.item, x.item]}><View style={{ flex: 1 }}><Text style={s.itemText}>{h.name}</Text><Text style={s.sub}>{`${dayMonth(h.date)} ${h.date.slice(0, 4)}, ${wd(h.date)}`}</Text></View>{value.own.some(o => o.date === h.date) && <Pressable style={s.hit} onPress={() => { set(v => ({ ...v, own: v.own.filter(o => o.date !== h.date) })); toastUndo(tr`Obrisano: ${h.name}`, () => set(v => ownDay(v, h))); }} accessibilityRole="button" accessibilityLabel={tr`Obriši: ${h.name}`}><Icon name="zatvori" size={18} color={C.soft} /></Pressable>}</View>)}{!value.land && !value.own.length && <Text style={s.text}>{tr('Upiši praznike svoje zemlje, pa se računaju i oni.')}</Text>}</Card>
      <Text style={f.note}>{tr('Praznici važe za celu zemlju. Pokrajinske, verske i dane svoje firme dodaj gore. Ostaje na telefonu.')}</Text>
    </Page>);
}
const x = sheet(() => ({ item: { paddingVertical: 8 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, step: { flexDirection: 'row', alignItems: 'center', gap: 20 }, big: { color: C.text, fontFamily: F.head, fontSize: 30, lineHeight: 40 } }));
