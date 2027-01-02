// Tajmeri: više odjednom, svaki sa imenom i zvukom i kad je aplikacija zatvorena.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { hhmm } from './brief';
import { tr } from './i18n';
import { Fill } from './motion';
import { askNotify, timerEnd } from './notify';
import { Btn, f, Page } from './Page';
import { addTimer, change, drop, face, hold, inOrder, leftOf, more, parseTimer, QUICK, resume, type Timer, type Timers } from './tajmeri';
import { C, F, sheet } from './theme';
import { toast } from './toast';
import { AddBar, Card, Chip, Heading, Lime, s } from './ui';

export function TajmeriSheet({ open, close, value, set }: { open: boolean; close: () => void; value: Timers; set: (f: (v: Timers) => Timers) => void }) {
  const [at, setAt] = useState(Date.now()), moving = value.list.some(t => t.end !== undefined && t.end > at);
  useEffect(() => { if (!open) return; setAt(Date.now()); if (!moving) return; const t = setInterval(() => setAt(Date.now()), 500); return () => clearInterval(t); }, [open, moving, value]);
  const name = (t: { name: string }) => t.name || tr('Tajmer'), ring = async (t: Timer) => { if (t.end !== undefined && t.end > Date.now() && await askNotify().catch(() => false)) await timerEnd(t.slot, { at: t.end, title: name(t), body: tr('Vreme je isteklo.') }); else await timerEnd(t.slot, null); };
  const start = (t: { name: string; ms: number } | null) => { if (!t) return false; const r = addTimer(value, t, Date.now()); if (!r) { toast(tr('Pet tajmera već radi. Skloni jedan, pa dodaj nov.')); return true; } set(() => r.v); setAt(Date.now()); void ring(r.v.list.at(-1)!); return true; };
  const edit = (t: Timer, g: (t: Timer) => Timer) => { const next = g(t); set(v => change(v, t.slot, () => next)); setAt(Date.now()); void ring(next); }, away = (t: Timer) => { set(v => drop(v, t.slot)); void timerEnd(t.slot, null); };
  return (
    <Page open={open} close={close} title={tr('Tajmeri')}>
      <AddBar key="dodaj" label={tr('Nov tajmer')} hint={tr('Dodaj: testenina 9 min')} tip={tr('Napiši koliko, na primer: testenina 9 min, 1 h 20 min ili samo 9.')} onAdd={q => start(parseTimer(q))} />
      {inOrder(value, at).map(t => { const left = leftOf(t, at), run = t.end !== undefined, over = run && left === 0; return <Card key={t.slot}><Text style={s.sub}>{name(t)}</Text><Text style={[x.big, over && { color: C.accent }]} accessibilityLabel={`${name(t)}: ${face(left)}`}>{over ? tr('Gotovo') : face(left)}</Text><Text style={s.text}>{over ? tr`Zvonio u ${hhmm(t.end!)}` : run ? tr`Zvoni u ${hhmm(t.end!)}` : tr('Pauzirano')}</Text>
        {!over && <View style={x.track}><Fill style={x.fill} part={Math.min(1, left / t.ms)} /></View>}
        <View style={f.row}>{over ? <Lime label={tr('Skloni')} onPress={() => away(t)} /> : <Lime label={run ? tr('Pauza') : tr('Nastavi')} onPress={() => edit(t, q => (run ? hold(q, Date.now()) : resume(q, Date.now())))} />}<Btn inset label={tr('+1 min')} onPress={() => edit(t, q => more(q, Date.now()))} />{!over && <Btn inset red label={tr('Obriši')} onPress={() => away(t)} />}</View></Card>; })}
      {value.last.length > 0 && <View key="skoro"><Heading title={tr('Nedavno')} /><View style={x.wrap}>{value.last.map((t, i) => <Chip key={i} label={`${name(t)}, ${face(t.ms)}`} on={false} onPress={() => start(t)} />)}</View></View>}
      <View key="brzo"><Heading title={tr('Na jedan dodir')} /><View style={x.wrap}>{QUICK.map(([n, m]) => <Chip key={n} label={`${tr(n)}, ${m} min`} on={false} onPress={() => start({ name: tr(n), ms: m * 60e3 })} />)}</View></View>
      <Text key="nota" style={f.note}>{tr('Zvuk stiže kao obaveštenje, i kad je aplikacija zatvorena.')}</Text>
    </Page>);
}
const x = sheet(() => ({ big: { color: C.text, fontFamily: F.head, fontSize: 48, lineHeight: 58 }, track: { height: 8, borderRadius: 4, backgroundColor: C.high, overflow: 'hidden', marginTop: 12 }, fill: { height: 8, borderRadius: 4, backgroundColor: C.accent }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 } }));
