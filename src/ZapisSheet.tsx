// Beleške: spisak u kartici Obaveze i prozor za pisanje. Sve se čuva dok se piše.
import { useEffect, useState } from 'react';
import { Share, Text, View } from 'react-native';
import { dayKey, hhmm } from './brief';
import { dayMonth } from './dates';
import { Icon } from './icons';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { toastUndo } from './toast';
import { AddBar, Card, Check, Chip, Lime, s } from './ui';
import { tr } from './i18n';
import { near, tie } from './veze';
import { inTag, tagsOf } from './liste';
import { addItem, clearDone, isList, items, LONGEST, MOST_NOTES, parts, pin, put, sorted, STARTS, tickItem, toItems, type Zapis } from './zapisi';

export type SetNotes = (f: (l: Zapis[]) => Zapis[]) => void;
export const blankNote = (): Zapis => ({ id: `${Date.now()}`, text: '', at: Date.now() });
const stamp = (at: number, now: Date) => (dayKey(new Date(at)) === dayKey(now) ? hhmm(at) : dayMonth(dayKey(new Date(at))));
const drop = (set: SetNotes, z: Zapis) => { set(l => l.filter(q => q.id !== z.id)); toastUndo(tr`Obrisano: ${parts(z.text).title.slice(0, 40)}`, () => set(l => [...l, z])); };

export function Notes({ list, set, now, open, map }: { /** Mapa beleški, uz Pro. */ map: () => void; list: Zapis[]; set: SetNotes; now: Date; open: (z: Zapis) => void }) {
  const full = list.length >= MOST_NOTES, [tag, setTag] = useState(''), tags = [...new Map(list.flatMap(z => tagsOf(z.text)).map(t => [t.toLowerCase(), t])).values()].slice(0, 20), only = tags.some(t => t === tag) ? tag : '', shown = only ? list.filter(z => inTag(z.text, only)) : list;
  return (
    <View>
      <AddBar label={tr('Nova beleška')} hint={tr('Dodaj: šifra kapije 4512')} tip={full ? tr('Spisak je pun. Obriši nešto staro.') : undefined} onAdd={t => { if (!t.trim() || full) return false; set(l => put(l, { ...blankNote(), text: t.trim() })); return true; }} />
      {tags.length > 0 && <View style={[x.wrap, { marginTop: 14 }]}>{tags.map(t => <Chip key={t} label={`#${t}`} on={only === t} onPress={() => setTag(only === t ? '' : t)} />)}</View>}
      <Card>{sorted(shown).map(z => { const { title, rest } = parts(z.text), todo = items(z.text); return (
        <Pressable key={z.id} style={x.row} onPress={() => open(z)} accessibilityRole="button" accessibilityHint={tr('Otvara izmenu')}>
          <View style={{ flex: 1 }}><Text style={x.title} numberOfLines={2}>{title}</Text>{!!rest && <Text style={s.sub} numberOfLines={2}>{rest}</Text>}</View>
          {todo.length > 0 && <Text style={[s.sub, { color: C.accent }]} accessibilityLabel={tr`Urađeno: ${todo.filter(q => q.on).length} od ${todo.length}`}>{`${todo.filter(q => q.on).length}/${todo.length}`}</Text>}
          {z.pin && <View accessible accessibilityLabel={tr('Zakačena')}><Icon name="igla" size={18} color={C.accent} /></View>}
          <Text style={s.sub}>{stamp(z.at, now)}</Text></Pressable>); })}
        {!list.length && <Text style={s.note}>{tr('Ovde stoji ono što nije obaveza: šifra kapije, mere za zavese, ideja za poklon.')}</Text>}</Card>
      <View style={x.more}>{!full && <Lime label={tr('Napiši dužu belešku')} onPress={() => open(blankNote())} />}{list.length > 1 && <Btn label={tr('Mapa beleški')} onPress={map} />}</View>
      <Text style={f.note}>{tr('Beleške ostaju na telefonu. AI ih ne vidi.')}</Text>
    </View>);
}
/** `value` je beleška koja je otvorena. Nova se upiše tek kad ima tekst. */
export function ZapisSheet({ value, list, close, set, task }: { value: Zapis | null; list: Zapis[]; close: () => void; set: SetNotes; /** Prvi red postaje obaveza. */ task: (title: string) => void }) {
  const [z, setZ] = useState<Zapis | null>(value), [joining, setJoining] = useState(false), [round, setRound] = useState(0);
  useEffect(() => { if (value) { setZ(value); setJoining(false); } }, [value]);
  if (!z) return null;
  const saved = list.find(q => q.id === z.id), title = parts(z.text).title, tied = saved ? near(list, z.id) : [], more = sorted(list).filter(q => q.id !== z.id && !tied.includes(q) && parts(q.text).title.length > 3).slice(0, 12), nameOf = (q: Zapis) => parts(q.text).title.replace(/\[\[|\]\]/g, '').slice(0, 40);
  const todo = items(z.text), ready = todo.filter(q => q.on).length, flat = z.text.split('\n').filter(l => l.trim()).length > 1 && !isList(z.text), redo = (text: string) => { write(text); setRound(n => n + 1); };
  const write = (text: string) => { const next = { ...z, text, at: Date.now(), ...(saved?.pin && { pin: true }) }; setZ(next); set(l => put(l, next)); };
  return (
    <Page open={!!value} close={close} title={tr('Beleška')}>
      {!z.text.trim() && <View key="poceci"><Text style={f.label}>{tr('Počni od')}</Text><View style={x.wrap}>{STARTS.map(q => <Chip key={q.name} label={tr(q.name)} on={false} onPress={() => redo([tr(q.name), ...q.rows.map(l => `${tr(l)}: `), ...(q.list ? ['[ ] '] : [])].join('\n'))} />)}</View></View>}
      {todo.length > 0 && <Card key="spisak"><Text style={s.sub}>{tr`Urađeno: ${ready} od ${todo.length}`}</Text>{todo.map(q => <Pressable key={q.i} style={x.row} onPress={() => redo(tickItem(z.text, q.i))} accessibilityRole="checkbox" accessibilityState={{ checked: q.on }} accessibilityLabel={q.t}><Check on={q.on} /><Text style={[s.text, { flex: 1, color: q.on ? C.soft : C.text }, q.on && { textDecorationLine: 'line-through' }]}>{q.t}</Text></Pressable>)}
        {ready > 0 && <View style={f.row}><Btn inset label={tr('Skloni urađeno')} onPress={() => { const was = z.text; redo(clearDone(z.text)); toastUndo(tr('Urađeno je sklonjeno.'), () => redo(was)); }} /></View>}</Card>}
      {isList(z.text) && <View key="stavka" style={{ marginTop: 12 }}><AddBar label={tr('Nova stavka')} hint={tr('Dodaj: kupi sijalice')} onAdd={t => { if (!t.trim()) return false; redo(addItem(z.text, t)); return true; }} /></View>}
      <Field key={`${z.id} ${round}`} tall autoFocus={!value?.text && !round} style={[f.input, x.paper]} label={tr('Tekst beleške')} defaultValue={z.text} onChangeText={write} maxLength={LONGEST} placeholder={tr('Prvi red je naslov')} />
      <Text style={f.note}>{tr('Čuva se samo, dok pišeš. Red koji počinje sa [ ] je stavka spiska, a #kuća svrstava belešku.')}</Text>
      {flat && <View key="uspisak" style={f.row}><Btn label={tr('Pretvori u spisak')} onPress={() => redo(toItems(z.text))} /></View>}
      {saved && (tied.length > 0 || more.length > 0) && <View key="veze"><Text style={f.label}>{tr('Povezane beleške')}</Text><View style={x.wrap}>{tied.map(q => <Chip key={q.id} label={nameOf(q)} icon={<Icon name="mreza" size={16} color={C.accent} />} on={false} onPress={() => { setZ(q); setRound(n => n + 1); setJoining(false); }} />)}{more.length > 0 && <Chip label={tr('Poveži')} icon={<Icon name="plus" size={16} color={joining ? C.ink : C.accent} />} on={joining} onPress={() => setJoining(!joining)} />}</View>
        {joining && <View style={[x.wrap, { marginTop: 10 }]}>{more.map(q => <Chip key={q.id} label={nameOf(q)} on={false} onPress={() => { write(tie(z.text, nameOf(q))); setRound(n => n + 1); setJoining(false); }} />)}</View>}</View>}
      {!!title && <View key="radnje" style={f.row}>
        <Btn label={saved?.pin ? tr('Otkači') : tr('Zakači na vrh')} onPress={() => set(l => pin(l, z.id))} />
        <Btn label={tr('Napravi obavezu')} onPress={() => { close(); task(title.slice(0, 120)); }} />
        <Btn label={tr('Pošalji')} onPress={() => { Share.share({ message: z.text }).catch(() => {}); }} />
        <Btn red label={tr('Obriši')} onPress={() => { close(); if (saved) drop(set, saved); }} /></View>}
    </Page>);
}
const x = sheet(() => ({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 60, gap: 12, paddingVertical: 8 }, title: { color: C.text, fontFamily: F.strong, fontSize: 17, lineHeight: 23 },
  more: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, paper: { height: undefined, minHeight: 240, maxHeight: 420, paddingTop: 16, paddingBottom: 16, lineHeight: 25, textAlignVertical: 'top' },
}));
