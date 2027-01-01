// Omiljeni alati na početnom ekranu, svaki sa onim što je sada važno.
import { Text, View } from 'react-native';
import { pinned, type ProWin } from './alati';
import { tr } from './i18n';
import { Icon } from './icons';
import { glance, type Shown } from './pogled';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { Heading, s } from './ui';

export const MojiCard = ({ pins, v, now, go }: { pins: ProWin[]; v: Shown; now: Date; go: (w: ProWin) => void }) => <View><Heading title={tr('Moji alati')} link={tr('Svi alati')} onLink={() => go('alati')} /><View style={x.grid}>{pinned(pins).map(([k, l, i, t]) => { const said = glance(k, v, now); return (
  <Pressable key={k} onPress={() => go(k)} style={x.tile} accessibilityRole="button" accessibilityLabel={`${tr(l)}. ${said || tr(t)}`}><View style={x.top}><View style={{ flexShrink: 0 }}><Icon name={i} size={20} color={C.accent} /></View><Text style={x.name} numberOfLines={1}>{tr(l)}</Text></View><Text style={said ? x.said : s.sub} numberOfLines={2}>{said || tr(t)}</Text></Pressable>); })}</View></View>;
const x = sheet(() => ({ grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 }, tile: { flexGrow: 1, flexBasis: '45%', minHeight: 84, borderRadius: 24, backgroundColor: C.raised, padding: 14, gap: 6 }, top: { flexDirection: 'row', alignItems: 'center', gap: 8 }, name: { flexShrink: 1, color: C.soft, fontFamily: F.strong, fontSize: 14, lineHeight: 20 }, said: { color: C.text, fontFamily: F.strong, fontSize: 16, lineHeight: 22 } }));
