import { Box, Column, Row, Spacer, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, fillMaxWidth, height, openURL, padding, size, width } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { ShopWidget } from './alatiWidget';

// Funkcija se izvršava odvojeno od aplikacije, zato su sve vrednosti unutar nje.
const KupovinaWidget = (props: ShopWidget, env: any) => {
  'widget';
  const t = new Date(), H = (env && env.heightDp) || 160, W = (env && env.widthDp) || 160, L = props.look, list = props.list || [], all = props.n || list.length, S = props.words || { title: 'Kupovina', empty: 'Spisak je prazan.' };
  const light = !!L && (L.m === 'light' || (L.m === 'sys' && !!env && env.colorScheme === 'light') || (L.m === 'sun' && t.getHours() >= 7 && t.getHours() < 19));
  const on = light ? '#121214' : '#FFFFFF', soft = light ? '#595C63' : '#A6A6AB', acc = L ? (light ? L.accL : L.acc) : '#E4F91C', back = (light ? '#FFFFFF' : '#0F0F10') + (L ? L.a : 'FF');
  const head = H >= 96 ? 26 : 0, row = 28, fits = Math.max(1, Math.floor((H - 24 - head) / row)), n = all > fits ? Math.max(1, fits - 1) : list.length, one = fits === 1 && all > 1, more = all - n;
  return (
    <Column verticalArrangement="center" modifiers={[fillMaxSize(), background(back), cornerRadius(L ? L.r : 24), padding(14, 12, 14, 12), openURL('pregled://kupovina')]}>
      {head ? <Text color={soft} maxLines={1} modifiers={[height(head)]} style={{ fontSize: 14 }}>{all ? `${S.title} ${all}` : S.title}</Text> : null}
      {one ? <Text color={on} maxLines={1} style={{ fontSize: 16, fontWeight: 'bold' }}>{`${all}: ${list.join(', ')}`}</Text> : list.slice(0, n).map((q, i) => (
        <Row key={`${i}`} verticalAlignment="center" modifiers={[fillMaxWidth(), height(row)]}>
          <Box modifiers={[size(8, 8), background(acc), cornerRadius(4)]}><Spacer /></Box><Spacer modifiers={[width(9)]} />
          <Text color={on} maxLines={1} modifiers={[width(W - 45)]} style={{ fontSize: 16, fontWeight: 'bold' }}>{q}</Text>
        </Row>))}
      {more > 0 && fits > 1 ? <Text color={soft} maxLines={1} modifiers={[height(row)]} style={{ fontSize: 14 }}>{`+${more}`}</Text> : null}
      {!list.length ? <Text color={on} maxLines={2} style={{ fontSize: 15, fontWeight: 'bold' }}>{S.empty}</Text> : null}
    </Column>);
};
export default createWidget<ShopWidget>('KupovinaWidget', KupovinaWidget, { list: [], n: 0, words: { title: 'Kupovina', empty: 'Spisak je prazan.' } });
