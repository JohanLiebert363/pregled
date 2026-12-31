// Šabloni: jedan dodir upiše ceo spisak obaveza u izabrani dan.
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { addDays, dayKey, dayName, type Task } from './brief';
import { Icon } from './icons';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { FREE_TEMPLATES, LINE, mayAdd, MOST_LINES, NAME, SABLONI, saveTemplate, STARTERS, tasksOf, type Template, toLines } from './sabloni';
import { useStored } from './store';
import { C, sheet } from './theme';
import { toastUndo } from './toast';
import { Card, Chip, Lime, s } from './ui';
import { plural, tr } from './i18n';

export function SabloniSheet({ open, close, now, plus, plans, add }: { open: boolean; close: () => void; now: Date; plus: boolean; plans: () => void; add: (tasks: Omit<Task, 'id'>[], title: string) => void }) {
  const [list, setList] = useStored<Template[]>(SABLONI, []), [day, setDay] = useState(dayKey(now)), [edit, setEdit] = useState<Template | null>(null), [title, setTitle] = useState(''), [text, setText] = useState(''), [bad, setBad] = useState('');
  useEffect(() => { if (open) { setDay(dayKey(new Date())); setEdit(null); } }, [open]);
  const start = (t: Template) => { setEdit(t); setTitle(t.title); setText(t.lines.join('\n')); setBad(''); };
  const fresh = (name = '', lines: string[] = []) => (mayAdd(list, plus) ? start({ id: `${Date.now()}`, title: name, lines }) : plans());
  const known = !!edit && list.some(t => t.id === edit.id);
  const save = () => { const lines = toLines(text), name = title.trim(); if (!name) return setBad(tr('Upiši naziv.')); if (!lines.length) return setBad(tr('Upiši bar jednu obavezu.')); setList(l => saveTemplate(l, { id: edit!.id, title: name, lines })); setEdit(null); };
  const drop = () => { const t = list.find(q => q.id === edit!.id); setEdit(null); if (t) { setList(l => l.filter(q => q.id !== t.id)); toastUndo(tr`Obrisano: ${t.title}`, () => setList(l => saveTemplate(l, t))); } };
  if (edit) return (
    <Page form open={open} close={() => setEdit(null)} title={known ? tr('Izmeni šablon') : tr('Nov šablon')}>
      <Field label={tr('Naziv')} value={title} onChangeText={t => { setTitle(t); setBad(''); }} maxLength={NAME} placeholder={tr('Na primer: Pakovanje za put')} />
      <Field tall style={[f.input, x.lines]} label={tr('Obaveze, svaka u svom redu')} value={text} onChangeText={t => { setText(t); setBad(''); }} maxLength={MOST_LINES * (LINE + 1)} placeholder={tr('Na primer: 18:00 trening')} />
      <Text style={f.note}>{tr`Najviše ${MOST_LINES}. Vreme na početku reda, na primer 18:00, postaje vreme obaveze.`}</Text>
      {!!bad && <Text style={f.bad} accessibilityLiveRegion="polite">{bad}</Text>}
      <View style={f.stack}><Lime wide label={tr('Sačuvaj')} onPress={save} />{known && <Btn wide red label={tr('Obriši')} onPress={drop} />}</View>
    </Page>);
  const use = (t: Template) => { add(tasksOf(t, day), t.title); close(); };
  return (
    <Page open={open} close={close} title={tr('Šabloni')}>
      <Text style={f.text}>{tr('Spisak koji ti stalno treba sačuvaj jednom, pa ga dodirom upiši u dan koji izabereš.')}</Text>
      {list.length > 0 && <><Text style={f.label}>{tr('Za koji dan')}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={x.bleed} contentContainerStyle={x.chips} accessibilityRole="tablist">{Array.from({ length: 7 }, (_, i) => dayKey(addDays(now, i))).map((k, i) => <Chip key={k} label={i === 0 ? tr('Danas') : i === 1 ? tr('Sutra') : dayName(k)} on={day === k} onPress={() => setDay(k)} />)}</ScrollView>
        <Card>{list.map(t => <View key={t.id} style={x.row}>
          <Pressable style={x.name} onPress={() => start(t)} accessibilityRole="button" accessibilityHint={tr('Otvara izmenu')}><Text style={s.itemText}>{t.title}</Text><Text style={s.sub} numberOfLines={1}>{plural(t.lines.length, 'obaveza', 'obaveze', 'obaveza')}</Text></Pressable>
          <Lime label={tr('Upiši#dugme')} onPress={() => use(t)} /></View>)}</Card></>}
      <View style={f.row}><Lime label={tr('Nov šablon')} onPress={() => fresh()} /></View>
      <Text style={f.h}>{tr('Kreni od primera')}</Text>
      <Card>{STARTERS.map(([name, lines]) => <Pressable key={name} style={x.row} onPress={() => fresh(tr(name), lines.map(l => tr(l)))} accessibilityRole="button"><View style={x.name}><Text style={s.itemText}>{tr(name)}</Text><Text style={s.sub} numberOfLines={1}>{lines.map(l => tr(l)).join(', ')}</Text></View><Icon name="plus" size={20} color={C.accent} /></Pressable>)}</Card>
      {!plus && <Text style={f.note}>{tr`Besplatno čuvaš ${plural(FREE_TEMPLATES, 'šablon', 'šablona', 'šablona')}. Uz Pro do 30.`}</Text>}
      {!mayAdd(list, plus) && !plus && <View style={f.row}><Btn label={tr('Pogledaj planove')} onPress={plans} /></View>}
      <Text style={f.note}>{tr('Šabloni ostaju na telefonu.')}</Text>
    </Page>);
}
const x = sheet(() => ({ row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 66 }, name: { flex: 1, minHeight: 48, justifyContent: 'center' }, lines: { height: undefined, minHeight: 200, maxHeight: 380, paddingTop: 16, paddingBottom: 16, lineHeight: 25, textAlignVertical: 'top' }, bleed: { marginHorizontal: -20, flexGrow: 0 }, chips: { gap: 8, paddingHorizontal: 20 } }));
