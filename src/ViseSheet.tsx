// Više odjednom: označi, pa pomeri, stavi u listu, završi ili obriši.
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { addDays, dayKey, dayName, type Task } from './brief';
import { dayMonth } from './dates';
import { tr } from './i18n';
import { lists } from './liste';
import { Mesec } from './Mesec';
import { Btn, f, Page } from './Page';
import { Pressable } from './press';
import { sheet } from './theme';
import { AddBar, Card, Check, Chip, Heading, s } from './ui';
import { type Do, nextMonday, openOnes, pickFrom, tagName, type Which } from './vise';

export function ViseSheet({ open, close, now, tasks, apply, later }: { open: boolean; close: () => void; now: Date; tasks: Task[]; apply: (ids: string[], a: Do) => void; /** Skida datum i čuva u „Jednog dana”. */ later: (ids: string[]) => void }) {
  const [on, setOn] = useState<string[]>([]), [which, setWhich] = useState<Which>('sve'), [panel, setPanel] = useState<'dan' | 'lista' | null>(null), today = dayKey(now), all = useMemo(() => openOnes(tasks), [tasks]), late = all.some(t => t.date < today), shown = pickFrom(all, which, today), ids = on.filter(id => all.some(t => t.id === id)), tags = lists(all);
  useEffect(() => { if (open) { setOn([]); setWhich('sve'); setPanel(null); } }, [open]);
  const days = [...new Set(shown.map(t => t.date))], full = shown.length > 0 && shown.every(t => ids.includes(t.id)), go = (a: Do) => { apply(ids, a); setOn([]); setPanel(null); }, flip = (id: string) => setOn(l => (l.includes(id) ? l.filter(q => q !== id) : [...l, id]));
  const name = (d: string) => (d === today ? tr('Danas') : d === dayKey(addDays(now, 1)) ? tr('Sutra') : `${dayName(d)}, ${dayMonth(d)}`), is = (w: Which) => JSON.stringify(w) === JSON.stringify(which);
  const foot = ids.length > 0 && <View style={{ flex: 1 }}><Text style={[s.itemText, { marginBottom: 10 }]} accessibilityLiveRegion="polite">{tr`Izabrano: ${ids.length}`}</Text>
    {panel === 'dan' && <View style={{ marginBottom: 12 }}><Mesec value="" now={now} pick={d => go({ do: 'dan', d })} /></View>}
    {panel === 'lista' && <View style={{ marginBottom: 12 }}>{tags.length > 0 && <View style={[x.wrap, { marginBottom: 10 }]}>{tags.slice(0, 8).map(t => <Chip key={t.tag} label={`#${t.tag}`} on={false} onPress={() => go({ do: 'lista', tag: t.tag })} />)}</View>}<AddBar label={tr('Nova lista')} hint={tr('Na primer: posao')} onAdd={q => { const tag = tagName(q); if (!tag) return false; go({ do: 'lista', tag }); return true; }} /></View>}
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={x.bleed} contentContainerStyle={x.chips} keyboardShouldPersistTaps="handled">
      <Chip label={tr('Danas')} on={false} onPress={() => go({ do: 'dan', d: today })} /><Chip label={tr('Sutra')} on={false} onPress={() => go({ do: 'dan', d: dayKey(addDays(now, 1)) })} />{nextMonday(now) !== dayKey(addDays(now, 1)) && <Chip label={dayName(nextMonday(now))} on={false} onPress={() => go({ do: 'dan', d: nextMonday(now) })} />}
      <Chip label={tr('Drugi dan')} on={panel === 'dan'} onPress={() => setPanel(p => (p === 'dan' ? null : 'dan'))} /><Chip label={tr('U listu')} on={panel === 'lista'} onPress={() => setPanel(p => (p === 'lista' ? null : 'lista'))} /><Chip label={tr('Jednog dana')} on={false} onPress={() => { later(ids); setOn([]); setPanel(null); }} /></ScrollView>
    <View style={[f.row, { marginTop: 10 }]}><Btn label={tr('Završi')} onPress={() => go({ do: 'gotovo', today })} /><Btn red label={tr('Obriši')} onPress={() => go({ do: 'brisi' })} /></View></View>;
  return (
    <Page open={open} close={close} title={tr('Više odjednom')} foot={foot}>
      {all.length > 0 && <View key="koje" style={x.wrap}><Chip label={tr('Sve#liste')} on={is('sve')} onPress={() => setWhich('sve')} />{late && <Chip label={tr('Ostalo od ranije')} on={is('kasni')} onPress={() => setWhich('kasni')} />}<Chip label={tr('Danas')} on={is('danas')} onPress={() => setWhich('danas')} />{tags.slice(0, 12).map(t => <Chip key={t.tag} label={`#${t.tag}`} on={is({ tag: t.tag })} onPress={() => setWhich({ tag: t.tag })} />)}</View>}
      {shown.length > 1 && <View key="sve" style={f.row}><Btn label={full ? tr('Poništi izbor') : tr('Izaberi sve')} onPress={() => setOn(full ? [] : [...new Set([...ids, ...shown.map(t => t.id)])])} /></View>}
      {days.map(d => <View key={d}><Heading title={name(d)} /><Card>{shown.filter(t => t.date === d).map(t => <Pressable key={t.id} onPress={() => flip(t.id)} style={x.row} accessibilityRole="checkbox" accessibilityState={{ checked: ids.includes(t.id) }}><View style={{ flex: 1 }}><Text style={s.itemText}>{t.title}</Text>{!!t.time && <Text style={s.sub}>{t.time}</Text>}</View><Check on={ids.includes(t.id)} /></Pressable>)}</Card></View>)}
      {!shown.length && <Card key="prazno"><Text style={s.text}>{all.length ? tr('Ovde nema ničega.') : tr('Nema otvorenih obaveza.')}</Text></Card>}
      <Text key="nota" style={f.note}>{tr('Obaveze koje se ponavljaju imaju svoj raspored, pa ih nema ovde.')}</Text>
    </Page>);
}
const x = sheet(() => ({ wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 6 }, bleed: { marginHorizontal: -20, flexGrow: 0 }, chips: { gap: 8, paddingHorizontal: 20 } }));
