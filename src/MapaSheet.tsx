// Mapa beleški: svaka je tačka, a linija spaja one koje se pominju.
import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import { tr } from './i18n';
import { f, Page } from './Page';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { Card } from './ui';
import { layout, onMap } from './veze';
import { parts, type Zapis } from './zapisi';

const H = 460, PAD = 44;
export function MapaSheet({ open, close, list, pick }: { open: boolean; close: () => void; list: Zapis[]; pick: (z: Zapis) => void }) {
  const [w, setW] = useState(0), { notes, edges, at } = useMemo(() => { const m = onMap(list); return { ...m, at: layout(m.notes.map(z => z.id), m.edges) }; }, [list]), deg = (id: string) => edges.filter(e => e.includes(id)).length, X = (id: string) => PAD + at.get(id)!.x * (w - PAD * 2), Y = (id: string) => 26 + at.get(id)!.y * (H - 80);
  return <Page open={open} close={close} title={tr('Mapa beleški')}>
    {notes.length ? <Card key="mapa"><View style={{ height: H }} onLayout={e => setW(e.nativeEvent.layout.width)}>{w > 0 && <><Svg width={w} height={H} style={{ position: 'absolute' }}>{edges.map(([a, b]) => <Line key={`${a} ${b}`} x1={X(a)} y1={Y(a)} x2={X(b)} y2={Y(b)} stroke={C.soft} strokeWidth={1.5} opacity={0.6} />)}{notes.map(z => { const n = deg(z.id), r = 7 + Math.min(4, n) * 2.5; return <Circle key={z.id} cx={X(z.id)} cy={Y(z.id)} r={r} fill={n ? C.accent : C.soft} />; })}</Svg>
      {notes.map(z => { const title = parts(z.text).title.replace(/\[\[|\]\]/g, ''); return <Pressable key={z.id} onPress={() => pick(z)} style={[x.node, { left: Math.max(0, Math.min(w - 88, X(z.id) - 44)), top: Y(z.id) - 16 }]} accessibilityRole="button" accessibilityLabel={title}><Text style={x.name} numberOfLines={2}>{title}</Text></Pressable>; })}</>}</View></Card> : <Text key="prazno" style={f.text}>{tr('Ovde će se pojaviti tvoje beleške. Napiši prvu u kartici Obaveze.')}</Text>}
    <Text style={f.note}>{edges.length ? tr('Dodirni tačku da otvoriš belešku.') : tr('Beleške se povežu kad jedna pomene naslov druge. Vezu možeš da dodaš i kad otvoriš belešku.')}</Text></Page>;
}
const x = sheet(() => ({ node: { position: 'absolute', width: 88, minHeight: 48, alignItems: 'center', paddingTop: 34 }, name: { color: C.text, fontFamily: F.strong, fontSize: 12, lineHeight: 15, textAlign: 'center' } }));
