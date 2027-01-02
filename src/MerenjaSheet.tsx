// Merenja: upis jednim redom, stubići i izveštaj za lekara.
import { useState } from 'react';
import { Share, Text, View } from 'react-native';
import { dayKey } from './brief';
import { dayMonth } from './dates';
import { tr } from './i18n';
import { Icon } from './icons';
import { addReading, bars, clock, type Kind, KINDS, meanOf, ofKind, parseReading, type Readings, report, show, urgent } from './merenja';
import { Btn, f, Page } from './Page';
import { Pressable } from './press';
import { C, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { AddBar, Card, Chip, Heading, s } from './ui';

const HINT: Record<Kind, string> = { pritisak: 'Upiši: 128/82 70', secer: 'Upiši: 5,6 pre jela', temp: 'Upiši: 37,2' };
export function MerenjaSheet({ open, close, now, value, set }: { open: boolean; close: () => void; now: Date; value: Readings; set: (f: (v: Readings) => Readings) => void }) {
  const [k, setK] = useState<Kind>(() => value.list.at(-1)?.k ?? 'pritisak'), [all, setAll] = useState(false), list = ofKind(value, k), last = list[0], unit = KINDS.find(q => q[0] === k)![2], warn = last && now.getTime() - last.at < 36e5 ? urgent(last) : null, means = ([[7, tr('7 dana')], [30, tr('30 dana')]] as [number, string][]).map(([n, l]) => ({ l, m: meanOf(value, k, n, now) })).filter(q => q.m), chart = bars(value, k);
  const add = (q: string) => { const r = parseReading(q, k); if (!r) { toast(k === 'pritisak' ? tr('Upiši gornji i donji, na primer 128/82.') : tr('Proveri broj, ovo ne izgleda kao merenje.')); return false; } set(v => addReading(v, r, new Date())); return true; };
  return (
    <Page open={open} close={close} title={tr('Merenja')}>
      <View key="vrste" style={x.wrap}>{KINDS.map(([q, l]) => <Chip key={q} label={tr(l)} on={k === q} onPress={() => { setK(q); setAll(false); }} />)}</View>
      <View key="upis" style={{ marginTop: 14 }}><AddBar key={k} label={tr('Novo merenje')} hint={tr(HINT[k])} onAdd={add} /></View>
      {!!warn && <Card key="hitno"><Text style={[s.text, { color: C.red }]} accessibilityLiveRegion="polite">{warn}</Text></Card>}
      {last ? <Card key="poslednje"><Text style={s.sub}>{tr`${dayMonth(dayKey(new Date(last.at)))} u ${clock(last.at)}`}</Text><Text style={f.big}>{show(last)} <Text style={s.sub}>{unit}</Text></Text>{!!last.p && <Text style={s.text}>{tr`Puls ${last.p}`}</Text>}
        {chart.length > 1 && <View style={x.chart} accessible accessibilityLabel={tr`Poslednjih ${chart.length} merenja`}>{chart.map(({ r, from, size }) => <View key={r.at} style={{ flex: 1 }}><View style={[x.bar, { bottom: `${from * 100}%` }, size ? { height: `${size * 100}%` } : x.dot]} /></View>)}</View>}</Card>
        : <Card key="prazno"><Text style={s.text}>{tr('Upiši prvo merenje. Posle nekoliko dana vidiš prosek i kretanje, a spisak možeš da pošalješ lekaru.')}</Text></Card>}
      {means.length > 0 && <View key="prosek" style={x.pair}>{means.map(q => <View key={q.l} style={{ flex: 1 }}><Card><Text style={s.sub}>{tr`Prosek, ${q.l}`}</Text><Text style={s.title}>{q.m!.text}</Text><Text style={s.sub}>{tr`Merenja: ${q.m!.n}`}</Text></Card></View>)}</View>}
      {list.length > 0 && <View key="lista"><Heading title={tr('Sva merenja')} /><Card>{list.slice(0, all ? 200 : 7).map(r => <View key={r.at} style={x.row}><View style={{ flex: 1 }}><Text style={s.itemText}>{show(r)}{r.p ? `, ${tr`puls ${r.p}`}` : ''}</Text><Text style={s.sub}>{[`${dayMonth(dayKey(new Date(r.at)))}, ${clock(r.at)}`, r.n].filter(Boolean).join(', ')}</Text></View>
        <Pressable hitSlop={10} onPress={() => { set(v => ({ list: v.list.filter(q => q !== r && q.at !== r.at) })); toastUndo(tr`Obrisano: ${show(r)}`, () => set(v => ({ list: [...v.list, r].sort((a, b) => a.at - b.at) }))); }} accessibilityRole="button" accessibilityLabel={tr`Obriši ${show(r)}`}><Icon name="zatvori" size={18} color={C.soft} /></Pressable></View>)}</Card>
        <View style={f.row}>{list.length > 7 && !all && <Btn label={tr('Prikaži sve')} onPress={() => setAll(true)} />}<Btn label={tr('Pošalji lekaru')} onPress={() => { Share.share({ message: report(value, k, now) }).catch(() => {}); }} /></View></View>}
      <Text key="nota" style={f.note}>{tr('Ovo je beležnica, ne dijagnoza. Šta brojevi znače za tebe kaže lekar. Merenja ostaju na telefonu i ne idu ni AI-ju.')}</Text>
    </Page>);
}
const x = sheet(() => ({ wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, pair: { flexDirection: 'row', gap: 10 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 }, chart: { flexDirection: 'row', gap: 4, height: 110, marginTop: 16 }, bar: { position: 'absolute', left: '20%', right: '20%', borderRadius: 6, backgroundColor: C.accent, minHeight: 6 }, dot: { height: 10, marginBottom: -5 } }));
