import { Box, Column, Row, Text } from '@expo/ui/jetpack-compose';
import { background, clickable, cornerRadius, fillMaxSize, fillMaxWidth, height, openURL, padding, size, width } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { WaterWidget } from './alatiWidget';

// Funkcija se izvršava odvojeno od aplikacije, zato su sve vrednosti unutar nje.
const VodaWidget = (props: WaterWidget, env: any) => {
  'widget';
  const t = new Date(), today = Math.round(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5), W = (env && env.widthDp) || 160, H = (env && env.heightDp) || 110, L = props.look, S = props.words || { title: 'Voda' };
  const light = !!L && (L.m === 'light' || (L.m === 'sys' && !!env && env.colorScheme === 'light') || (L.m === 'sun' && t.getHours() >= 7 && t.getHours() < 19));
  const on = light ? '#121214' : '#FFFFFF', soft = light ? '#595C63' : '#A6A6AB', acc = L ? (light ? L.accL : L.acc) : '#E4F91C', off = light ? '#D9DADF' : '#3A3A3E', back = (light ? '#FFFFFF' : '#0F0F10') + (L ? L.a : 'FF');
  // Čaše dodate na samom widgetu još nisu u aplikaciji, pa se sabiraju ovde. Posle ponoći kreće od nule.
  const add = (props.add || {}) as Record<string, number>; let more = 0; for (const k in add) if (add[k] === today) more++;
  const n = (props.d === today ? props.n : 0) + more, goal = props.goal || 8, tall = H >= 96, bar = W - 28, full = Math.min(1, n / goal);
  const btn = H >= 60 ? 44 : 34;
  return (
    <Column verticalArrangement="center" modifiers={[fillMaxSize(), background(back), cornerRadius(L ? L.r : 24), padding(14, 8, 14, 8), openURL('pregled://voda')]}>
      {tall ? <Text color={soft} maxLines={1} style={{ fontSize: 13 }}>{S.title}</Text> : null}
      <Row verticalAlignment="center" modifiers={[fillMaxWidth(), height(tall ? 52 : btn)]}>
        <Text color={n >= goal ? acc : on} maxLines={1} modifiers={[width(W - 28 - btn)]} style={{ fontSize: H < 60 ? 22 : W < 140 ? 22 : 30, fontWeight: 'bold' }}>{`${n}/${goal}`}</Text>
        {/* Dodir dodaje čašu i kad aplikacija ne radi. Ključ je trenutak dodira, da se ista čaša ne prenese dvaput. */}
        <Box contentAlignment="center" modifiers={[size(btn, btn), background(L ? L.acc : '#E4F91C'), cornerRadius(btn / 2), { ...clickable(() => { const r: Record<string, number> = {}; for (const k in add) r[k] = add[k]; r[`${new Date().getTime()}`] = today; return { add: r }; }), target: 'casa' }]}><Text color="#121214" maxLines={1} style={{ fontSize: H >= 60 ? 24 : 20, fontWeight: 'bold' }}>+</Text></Box>
      </Row>
      {tall ? <Box contentAlignment="centerStart" modifiers={[padding(0, 8, 0, 0)]}><Box modifiers={[size(bar, 8), background(off), cornerRadius(4)]} /><Box modifiers={[size(Math.max(8, bar * full), 8), background(n ? acc : off), cornerRadius(4)]} /></Box> : null}
    </Column>);
};
export default createWidget<WaterWidget>('VodaWidget', VodaWidget, { d: 0, n: 0, goal: 8, words: { title: 'Voda' } });
