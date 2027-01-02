// Šta je novo: novine na koje vredi obratiti pažnju i svi novi alati, svaki na dodir.
import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { tr } from './i18n';
import { Icon } from './icons';
import { type News, NEWS, newTools } from './novosti';
import { Btn, f, Page } from './Page';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { Chip, Heading, s } from './ui';

const FIRST = 18;
export function NovostiSheet({ open, close, seen, done, go }: { open: boolean; close: () => void; /** Do koje verzije je već pročitano. */ seen: number; done: () => void; go: (w: NonNullable<News['to']>) => void }) {
  const was = useRef(seen), [all, setAll] = useState(false); useEffect(() => { if (open) { was.current = seen; setAll(false); done(); } }, [open]);
  const tools = newTools(), show = all ? tools : tools.slice(0, FIRST);
  return (
    <Page open={open} close={close} title={tr('Šta je novo')}>
      {NEWS.map(q => { const isNew = q.n > was.current, body = <><View style={x.icon}><Icon name={q.icon} size={24} color={C.accent} /></View><View style={{ flex: 1 }}><Text style={x.title}>{tr(q.title)}</Text><Text style={s.sub}>{tr(q.text)}</Text>{isNew && was.current > 0 && <Text style={x.mark}>{tr('Novo')}</Text>}</View></>; return q.to ? <Pressable key={q.title} style={x.row} onPress={() => go(q.to!)} accessibilityRole="button">{body}<Icon name="strelica" size={18} color={C.soft} /></Pressable> : <View key={q.title} style={x.row} accessible>{body}</View>; })}
      <Heading title={tr('Novi alati')} /><View style={x.wrap}>{show.map(([k, l, i]) => <Chip key={k} label={tr(l)} icon={<Icon name={i} size={18} color={C.accent} />} on={false} onPress={() => go(k)} />)}</View>
      {show.length < tools.length && <View style={f.row}><Btn label={tr`Još ${tools.length - show.length}`} onPress={() => setAll(true)} /></View>}
      <Text style={f.note}>{tr('Ovu stranu uvek možeš da nađeš među alatima.')}</Text>
    </Page>);
}
const x = sheet(() => ({ row: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: C.raised, borderRadius: 24, padding: 16, marginBottom: 10 }, icon: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.high, alignItems: 'center', justifyContent: 'center' }, title: { color: C.text, fontFamily: F.head, fontSize: 17, lineHeight: 22 }, mark: { color: C.accent, fontFamily: F.strong, fontSize: 13, marginTop: 4 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 } }));
