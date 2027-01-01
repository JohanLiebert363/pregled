import { Box, Column, Row, Spacer, Text } from '@expo/ui/jetpack-compose';
import { background, clickable, cornerRadius, fillMaxSize, fillMaxWidth, height, openURL, padding, size, width } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { ShopWidget } from './alatiWidget';

// Funkcija se izvršava odvojeno od aplikacije, zato su sve vrednosti unutar nje.
const KupovinaWidget = (props: ShopWidget, env: any) => {
  'widget';
  const t = new Date(), H = (env && env.heightDp) || 160, W = (env && env.widthDp) || 160, L = props.look, list = props.list || [], all = props.n || list.length, S = props.words || { title: 'Kupovina', empty: 'Spisak je prazan.' };
  const light = !!L && (L.m === 'light' || (L.m === 'sys' && !!env && env.colorScheme === 'light') || (L.m === 'sun' && t.getHours() >= 7 && t.getHours() < 19));
  const on = light ? '#121214' : '#FFFFFF', soft = light ? '#595C63' : '#A6A6AB', acc = L ? (light ? L.accL : L.acc) : '#E4F91C', off = light ? '#D9DADF' : '#3A3A3E', tick = light ? '#FFFFFF' : '#121214', back = (light ? '#FFFFFF' : '#0F0F10') + (L ? L.a : 'FF');
  const head = H >= 96 ? 26 : 0, row = 34, done = (props.done || {}) as Record<string, number>, ids = props.ids || [], left = all - ids.filter(q => done[q] > 0).length, fits = Math.max(1, Math.floor((H - 24 - head) / row)), n = !(env && env.heightDp) ? list.length : all > fits ? (head ? fits : Math.max(1, fits - 1)) : list.length, one = fits === 1 && all > 1, more = all - n;
  return (
    <Column verticalArrangement="center" modifiers={[fillMaxSize(), background(back), cornerRadius(L ? L.r : 24), padding(14, 12, 14, 12), openURL('pregled://kupovina')]}>
      {head ? <Text color={soft} maxLines={1} modifiers={[height(head)]} style={{ fontSize: 14 }}>{all ? `${S.title} ${left}` : S.title}</Text> : null}
      {one ? <Text color={on} maxLines={1} style={{ fontSize: 16, fontWeight: 'bold' }}>{`${left}: ${list.filter((_, i) => !(done[ids[i]] > 0)).join(', ')}`}</Text> : list.slice(0, n).map((q, i) => (
        <Row key={`${i}`} verticalAlignment="center" modifiers={[fillMaxWidth(), height(row)]}>
          {/* Dodir na kvadratić štiklira i kad aplikacija ne radi, a dodir na naziv otvara spisak. */}
          <Box contentAlignment="centerStart" modifiers={[size(34, row), { ...clickable(() => { const r: Record<string, number> = {}; for (const k in done) r[k] = done[k]; r[ids[i]] = (done[ids[i]] > 0 ? -1 : 1) * new Date().getTime(); return { done: r }; }), target: `k${ids[i]}` }]}><Box contentAlignment="center" modifiers={[size(20, 20), background(done[ids[i]] > 0 ? acc : off), cornerRadius(7)]}>{done[ids[i]] > 0 ? <Text color={tick} maxLines={1} style={{ fontSize: 13, fontWeight: 'bold' }}>✓</Text> : <Spacer />}</Box></Box>
          <Text color={done[ids[i]] > 0 ? soft : on} maxLines={1} modifiers={[width(W - 62)]} style={{ fontSize: 16, fontWeight: 'bold' }}>{q}</Text>
        </Row>))}
      {more > 0 && fits > 1 && !head ? <Text color={soft} maxLines={1} modifiers={[height(row)]} style={{ fontSize: 14 }}>{`+${more}`}</Text> : null}
      {!list.length ? <Text color={on} maxLines={2} style={{ fontSize: 15, fontWeight: 'bold' }}>{S.empty}</Text> : null}
    </Column>);
};
export default createWidget<ShopWidget>('KupovinaWidget', KupovinaWidget, { list: [], ids: [], n: 0, words: { title: 'Kupovina', empty: 'Spisak je prazan.' } });
