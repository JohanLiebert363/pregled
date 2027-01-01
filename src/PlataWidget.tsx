import { Column, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, openURL, padding } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { PayWidget } from './alatiWidget';

// Funkcija se izvršava odvojeno od aplikacije, zato su sve vrednosti unutar nje.
const PlataWidget = (props: PayWidget, env: any) => {
  'widget';
  const t = new Date(), today = Math.round(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5), W = (env && env.widthDp) || 160, H = (env && env.heightDp) || 110, L = props.look, S = props.words || { title: 'Do plate', empty: 'Dodirni i upiši platu.' };
  const q = (props.days || []).filter(d => d.d === today)[0];
  const light = !!L && (L.m === 'light' || (L.m === 'sys' && !!env && env.colorScheme === 'light') || (L.m === 'sun' && t.getHours() >= 7 && t.getHours() < 19));
  const on = light ? '#121214' : '#FFFFFF', soft = light ? '#595C63' : '#A6A6AB', back = (light ? '#FFFFFF' : '#0F0F10') + (L ? L.a : 'FF');
  const color = !q || q.s === 'ok' ? on : q.s === 'bad' ? (light ? '#B3261E' : '#FF8A80') : light ? '#8A5A00' : '#FFC22E';
  const big = q ? Math.max(15, Math.min(34, H >= 96 ? 34 : 24, Math.floor((W - 28) / (q.n.length * 0.58)))) : 15;
  return (
    <Column verticalArrangement="center" modifiers={[fillMaxSize(), background(back), cornerRadius(L ? L.r : 24), padding(14, 8, 14, 8), openURL('pregled://plata')]}>
      {H >= 60 ? <Text color={soft} maxLines={1} style={{ fontSize: 13 }}>{q ? q.top : S.title}</Text> : null}
      <Text color={color} maxLines={q ? 1 : 2} style={{ fontSize: big, fontWeight: 'bold' }}>{q ? q.n : S.empty}</Text>
      {q && H >= 96 && W >= 130 ? <Text color={soft} maxLines={1} style={{ fontSize: 13 }}>{q.sub}</Text> : null}
    </Column>);
};
export default createWidget<PayWidget>('PlataWidget', PlataWidget, { days: [], words: { title: 'Do plate', empty: 'Dodirni i upiši platu.' } });
