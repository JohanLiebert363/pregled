// Čitam i gledam: knjige, serije i filmovi, dokle se stiglo i ocena.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { dayMonth } from './dates';
import { addTitle, finish, goTo, inYear, parseTitle, rate, shelf, type Sort, SORTS, type Title, type Titles } from './gledam';
import { tr } from './i18n';
import { Icon } from './icons';
import { Fill } from './motion';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { toastUndo } from './toast';
import { AddBar, Card, Chip, Heading, Lime, s } from './ui';

const HINT: Record<Sort, string> = { knjiga: 'Dodaj: Na Drini ćuprija 320', serija: 'Dodaj: Dark 26', film: 'Dodaj: naslov filma' };
const TIP: Record<Sort, string> = { knjiga: 'Broj na kraju je broj strana, ali ne mora.', serija: 'Broj na kraju je broj epizoda, ali ne mora.', film: 'Upiši film, a kad ga odgledaš, oceni ga.' };
export function GledamSheet({ open, close, now, value, set }: { open: boolean; close: () => void; now: Date; value: Titles; set: (f: (v: Titles) => Titles) => void }) {
  const [pick, setPick] = useState<string | null>(null), [draft, setDraft] = useState(''), kind = value.kind, l = shelf(value, kind), year = now.getFullYear(), n = inYear(value, kind, year), step = kind === 'knjiga' ? 10 : 1;
  useEffect(() => { if (!open) setPick(null); }, [open]);
  const show = (t: Title) => { setPick(pick === t.id ? null : t.id); setDraft(t.at ? `${t.at}` : ''); }, where = (t: Title) => (t.done ? dayMonth(t.done) : kind === 'film' ? '' : t.of ? (kind === 'knjiga' ? tr`Strana ${t.at} od ${t.of}` : tr`Epizoda ${t.at} od ${t.of}`) : t.at ? (kind === 'knjiga' ? tr`Strana ${t.at}` : tr`Epizoda ${t.at}`) : '');
  const drop = (t: Title) => { const was = value; set(v => ({ ...v, list: v.list.filter(q => q.id !== t.id) })); toastUndo(tr`Obrisano: ${t.name}`, () => set(() => was)); };
  const row = (t: Title) => { const on = pick === t.id; return <View key={t.id} style={x.item}><View style={x.row}><Pressable onPress={() => show(t)} style={{ flex: 1, minHeight: 52, justifyContent: 'center' }} accessibilityRole="button" accessibilityState={{ expanded: on }}><Text style={s.itemText}>{t.name}</Text>{!!where(t) && <Text style={s.sub}>{where(t)}</Text>}</Pressable>{t.stars ? <Text style={x.stars} accessibilityLabel={tr`Ocena ${t.stars}`}>{`${t.stars} ★`}</Text> : !t.done && kind !== 'film' && <Btn inset label={`+${step}`} onPress={() => set(v => goTo(v, t.id, t.at + step, new Date()))} />}</View>
    {!t.done && !!t.of && t.at > 0 && <View style={x.track}><Fill style={x.fill} part={t.at / t.of} /></View>}
    {on && <View style={{ marginBottom: 10 }}>{!t.done && kind !== 'film' && <Field inset label={kind === 'knjiga' ? tr('Na kojoj si strani') : tr('Na kojoj si epizodi')} value={draft} onChangeText={setDraft} keyboardType="number-pad" maxLength={5} returnKeyType="done" onSubmitEditing={() => { if (draft.trim()) set(v => goTo(v, t.id, +draft || 0, new Date())); }} />}
      <View style={x.rate}>{[1, 2, 3, 4, 5].map(i => <Pressable key={i} onPress={() => set(v => rate(v, t.id, i))} style={s.hit} accessibilityRole="button" accessibilityState={{ selected: t.stars === i }} accessibilityLabel={tr`Ocena ${i}`}><Text style={[x.star, i <= (t.stars ?? 0) && { color: '#FFC22E' }]}>★</Text></Pressable>)}</View>
      <View style={f.row}><Lime label={t.done ? tr('Ipak nije gotovo') : kind === 'knjiga' ? tr('Pročitano') : tr('Odgledano')} onPress={() => set(v => finish(v, t.id, new Date()))} /><Btn inset red label={tr('Obriši')} onPress={() => drop(t)} /></View></View>}</View>; };
  const part = (title: string, list: Title[]) => list.length > 0 && <View key={title}><Heading title={tr(title)} /><Card>{list.map(row)}</Card></View>;
  return (
    <Page open={open} close={close} title={tr('Čitam i gledam')}>
      <View key="vrste" style={x.wrap} accessibilityRole="tablist">{(Object.keys(SORTS) as Sort[]).map(k => <Chip key={k} label={tr(SORTS[k])} on={k === kind} onPress={() => { set(v => ({ ...v, kind: k })); setPick(null); }} />)}</View>
      <AddBar key={`dodaj${kind}`} label={tr('Nov naslov')} hint={tr(HINT[kind])} onAdd={q => { const t = parseTitle(q, kind); if (!t) return false; set(v => addTitle(v, t, Date.now())); return true; }} />
      {n > 0 && <Card key="godina"><Text style={x.big}>{n}</Text><Text style={s.sub}>{tr`Završeno ${year}. godine`}</Text></Card>}
      {part('U toku', l.now)}{part('Na redu', l.next)}{part('Završeno', l.done.slice(0, 100))}
      {!l.now.length && !l.next.length && !l.done.length && <Card key="prazno"><Text style={s.text}>{tr(TIP[kind])}</Text></Card>}
      <Text key="nota" style={f.note}>{tr('Dodirni naslov da upišeš dokle si, oceniš ili završiš. Ostaje na telefonu.')}</Text>
    </Page>);
}
const x = sheet(() => ({ big: { color: C.text, fontFamily: F.head, fontSize: 34, lineHeight: 42 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }, item: { paddingVertical: 4 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 }, stars: { color: '#FFC22E', fontFamily: F.head, fontSize: 16 }, rate: { flexDirection: 'row', marginTop: 8 }, star: { color: C.soft, fontSize: 28, lineHeight: 36 }, track: { height: 6, borderRadius: 3, backgroundColor: C.high, overflow: 'hidden', marginBottom: 8 }, fill: { height: 6, borderRadius: 3, backgroundColor: C.accent } }));
