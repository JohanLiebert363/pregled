import { Box, Column, Row, Spacer, Text } from '@expo/ui/jetpack-compose';
import { background, clickable, cornerRadius, fillMaxSize, fillMaxWidth, height, openURL, padding, size, width } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { HabitsWidget } from './navike';

// Funkcija se izvršava odvojeno od aplikacije, zato su sve vrednosti unutar nje.
const NavikeWidget = (props: HabitsWidget, env: any) => {
  'widget';
  const t = new Date(), today = Math.round(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5);
  const W = (env && env.widthDp) || 160, H = (env && env.heightDp) || 160, L = props.look, tap = (props.tap || {}) as Record<string, [number, number, number]>, list = (props.list || []).map(h => { const q = tap[h.i]; return !q ? h : { ...h, d: q[1] ? (h.d.indexOf(q[0]) >= 0 ? h.d : [...h.d, q[0]]) : h.d.filter(k => k !== q[0]) }; }), S = props.words || { title: 'Navike', empty: 'Dodirni da dodaš naviku.' };
  const light = !!L && (L.m === 'light' || (L.m === 'sys' && !!env && env.colorScheme === 'light') || (L.m === 'sun' && t.getHours() >= 7 && t.getHours() < 19));
  const on = light ? '#121214' : '#FFFFFF', soft = light ? '#595C63' : '#A6A6AB', acc = L ? (light ? L.accL : L.acc) : '#E4F91C', tick = light ? '#FFFFFF' : '#121214', off = light ? '#D9DADF' : '#3A3A3E', back = (light ? '#FFFFFF' : '#0F0F10') + (L ? L.a : 'FF');
  const head = H >= 110 ? 24 : 0, ih = H - 24 - head, iw = W - 28, wide = W >= 230, row = wide ? 34 : 38, box = 32, n = !(env && env.heightDp) ? list.length : Math.max(1, Math.min(list.length, Math.floor(ih / row))), dots = wide ? 7 * 14 : 0, num = W >= 150 ? 38 : 0;
  // Dok današnja kvačica nije stavljena, niz od juče još traje.
  const due = (w: number[] | undefined, q: number) => !w || w.indexOf((q + 4) % 7) >= 0;
  const streak = (d: number[], w?: number[]) => { let c = 0; for (let i = d.indexOf(today) >= 0 ? 0 : 1; i < 600; i++) { if (d.indexOf(today - i) >= 0) c++; else if (due(w, today - i)) break; } return c; };
  return (
    <Column verticalArrangement="center" modifiers={[fillMaxSize(), background(back), cornerRadius(L ? L.r : 24), padding(14, 12, 14, 12), openURL('pregled://navike')]}>
      {head ? <Text color={soft} maxLines={1} modifiers={[height(head)]} style={{ fontSize: 14 }}>{list.length ? `${S.title} ${list.filter(h => h.d.indexOf(today) >= 0).length}/${list.filter(h => due(h.w, today) || h.d.indexOf(today) >= 0).length}` : S.title}</Text> : null}
      {list.length ? list.slice(0, n).map((h, i) => (
        <Row key={`${i}`} verticalAlignment="center" modifiers={[fillMaxWidth(), height(row)]}>
          {/* Dodir na kvadratić štiklira i kad aplikacija ne radi. */}
          <Box contentAlignment="centerStart" modifiers={[size(box, row), { ...clickable(() => { const r: Record<string, [number, number, number]> = {}; for (const k in tap) r[k] = tap[k]; r[h.i] = [today, h.d.indexOf(today) >= 0 ? 0 : 1, new Date().getTime()]; return { tap: r }; }), target: `n${h.i}` }]}><Box contentAlignment="center" modifiers={[size(20, 20), background(h.d.indexOf(today) >= 0 ? acc : off), cornerRadius(7)]}>{h.d.indexOf(today) >= 0 ? <Text color={tick} maxLines={1} style={{ fontSize: 13, fontWeight: 'bold' }}>✓</Text> : <Spacer />}</Box></Box>
          <Text color={h.d.indexOf(today) >= 0 || !due(h.w, today) ? soft : on} maxLines={1} modifiers={[width(iw - box - dots - num)]} style={{ fontSize: 16, fontWeight: 'bold' }}>{h.t}</Text>
          {wide ? <Row verticalAlignment="center" modifiers={[width(dots)]}>{[6, 5, 4, 3, 2, 1, 0].map(q => <Row key={`${q}`}><Box modifiers={[size(9, 9), background(h.d.indexOf(today - q) >= 0 ? acc : off), cornerRadius(5)]}><Spacer /></Box><Spacer modifiers={[width(5)]} /></Row>)}</Row> : null}
          {num ? <Text color={acc} maxLines={1} modifiers={[width(num)]} style={{ fontSize: 18, fontWeight: 'bold', textAlign: 'end' }}>{h.g ? `${h.d.filter(q => q > today - ((t.getDay() + 6) % 7) - 1).length}/${h.g}` : `${streak(h.d, h.w)}`}</Text> : null}
        </Row>)) : <Text color={on} maxLines={3} style={{ fontSize: 15, fontWeight: 'bold' }}>{S.empty}</Text>}
    </Column>);
};
export default createWidget<HabitsWidget>('NavikeWidget', NavikeWidget, { list: [], words: { title: 'Navike', empty: 'Dodirni da dodaš naviku.' } });
