// „Čeka te”: ono iz alata što je danas na redu, svaki red otvara svoj alat.
import { useState } from 'react';
import { Text, View } from 'react-native';
import type { ProWin, Wait } from './alati';
import { tr } from './i18n';
import { Icon } from './icons';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { Card, Heading, s } from './ui';

/** Prva četiri, da kartica ne potisne ostatak pregleda. */
const FIRST = 4;
export function CekaCard({ list, go }: { list: Wait[]; go: (w: ProWin) => void }) { const [all, setAll] = useState(false), show = all || list.length <= FIRST + 1 ? list : list.slice(0, FIRST); return <View><Heading title={tr('Čeka te')} link={tr('Alati')} onLink={() => go('alati')} /><Card>{show.map((w, i) => (
  <Pressable key={`${w.win}${i}`} style={x.row} onPress={() => go(w.win)} accessibilityRole="button"><Icon name={w.icon} size={22} color={C.accent} /><View style={{ flex: 1 }}><Text style={x.title} numberOfLines={2}>{w.title}</Text><Text style={s.sub}>{w.sub}</Text></View><Icon name="strelica" size={18} color={C.soft} /></Pressable>))}{show.length < list.length && <Pressable onPress={() => setAll(true)} style={x.more} accessibilityRole="button"><Text style={s.warn}>{tr`Još ${list.length - show.length}`}</Text></Pressable>}</Card></View>; }
const x = sheet(() => ({ more: { minHeight: 48, justifyContent: 'center' }, row: { flexDirection: 'row', alignItems: 'center', minHeight: 56, gap: 14, paddingVertical: 6 }, title: { color: C.text, fontFamily: F.body, fontSize: 17, lineHeight: 23 } }));
