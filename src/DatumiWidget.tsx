import { Column, Row, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, fillMaxWidth, height, openURL, padding, width } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { DatesWidget } from './alatiWidget';

// Funkcija se izvršava odvojeno od aplikacije, zato su sve vrednosti unutar nje.
const DatumiWidget = (props: DatesWidget, env: any) => {
  'widget';
  const t = new Date(), today = Math.round(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5), W = (env && env.widthDp) || 160, H = (env && env.heightDp) || 160, L = props.look, S = props.words || { empty: 'Dodaj datum koji čekaš.', now: 'Danas', one: 'dan', many: 'dana', sl: 1 };
  const light = !!L && (L.m === 'light' || (L.m === 'sys' && !!env && env.colorScheme === 'light') || (L.m === 'sun' && t.getHours() >= 7 && t.getHours() < 19));
  const on = light ? '#121214' : '#FFFFFF', soft = light ? '#595C63' : '#A6A6AB', acc = L ? (light ? L.accL : L.acc) : '#E4F91C', back = (light ? '#FFFFFF' : '#0F0F10') + (L ? L.a : 'FF');
  const list = (props.list || []).filter(q => q.d >= today), first = list[0], left = first ? first.d - today : 0;
  // „21 dan”, ali „11 dana”. U ostalim jezicima je jednina samo uz jedan.
  const unit = (n: number) => (n === 1 || (S.sl && n % 10 === 1 && n % 100 !== 11) ? S.one : S.many);
  const tall = H >= 96, rows = tall ? Math.max(0, Math.min(list.length - 1, Math.floor((H - 118) / 26))) : 0, big = tall ? 40 : H >= 60 ? 26 : 20;
  return (
    <Column verticalArrangement="center" modifiers={[fillMaxSize(), background(back), cornerRadius(L ? L.r : 24), padding(14, 8, 14, 8), openURL('pregled://datumi')]}>
      {!first ? <Text color={on} maxLines={2} style={{ fontSize: 15, fontWeight: 'bold' }}>{S.empty}</Text> : null}
      {first && !tall ? <Row verticalAlignment="center"><Text color={acc} maxLines={1} style={{ fontSize: big, fontWeight: 'bold' }}>{left ? `${left}` : '!'}</Text><Text color={on} maxLines={1} modifiers={[width(Math.max(40, W - 30 - (left ? `${left}`.length : 1) * big * 0.62)), padding(10, 0, 0, 0)]} style={{ fontSize: 15, fontWeight: 'bold' }}>{first.t}</Text></Row> : null}
      {first && tall ? <Text color={on} maxLines={1} style={{ fontSize: 15, fontWeight: 'bold' }}>{first.t}</Text> : null}
      {first && tall ? <Row verticalAlignment="center"><Text color={acc} maxLines={1} style={{ fontSize: left ? big : 30, fontWeight: 'bold' }}>{left ? `${left}` : S.now}</Text>{left ? <Text color={soft} maxLines={1} modifiers={[padding(8, 0, 0, 0)]} style={{ fontSize: 16 }}>{unit(left)}</Text> : null}</Row> : null}
      {first && tall ? <Text color={soft} maxLines={1} style={{ fontSize: 13 }}>{first.s}</Text> : null}
      {list.slice(1, 1 + rows).map(q => (
        <Row key={`${q.t}${q.d}`} verticalAlignment="center" modifiers={[fillMaxWidth(), height(26)]}>
          <Text color={on} maxLines={1} modifiers={[width(W - 28 - 34)]} style={{ fontSize: 14 }}>{q.t}</Text><Text color={soft} maxLines={1} modifiers={[width(34)]} style={{ fontSize: 14, fontWeight: 'bold', textAlign: 'right' }}>{`${q.d - today}`}</Text>
        </Row>))}
    </Column>);
};
export default createWidget<DatesWidget>('DatumiWidget', DatumiWidget, { list: [], words: { empty: 'Dodaj datum koji čekaš.', now: 'Danas', one: 'dan', many: 'dana', sl: 1 } });
