import { Column, Row, Spacer, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, fillMaxWidth, height, openURL, padding, width } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { WidgetProps } from './widgetData';

// Funkcija se izvršava odvojeno od aplikacije, zato su sve vrednosti unutar nje.
const PregledWidget = (props: WidgetProps) => {
  'widget';
  const now = Date.now() / 60000;
  const list = props.entries || [];
  let e = list[0];
  for (const x of list) if (x.min <= now) e = x;
  if (!e) e = { min: 0, slot: 'vece', hello: 'Pregled', lead: 'Dodirni da učitaš svoj dan.', rows: [] };
  const bg = e.slot === 'jutro' ? '#8E3B18' : e.slot === 'dan' ? '#994A12' : '#2B1822';
  return (
    <Column modifiers={[fillMaxSize(), background(bg), cornerRadius(24), padding(18, 14, 18, 12), openURL('pregled://')]}>
      <Text color="#F3D9BF" maxLines={1} style={{ fontSize: 13 }}>{e.hello}</Text>
      <Spacer modifiers={[height(2)]} />
      <Text color="#FBEFE2" maxLines={3} style={{ fontSize: 21, fontWeight: 'bold' }}>{e.lead}</Text>
      <Spacer modifiers={[height(8)]} />
      {e.rows.map(r => (
        <Row key={r.id} modifiers={[fillMaxWidth(), padding(0, 2, 0, 2)]}>
          <Text color="#FFC36B" maxLines={1} modifiers={[width(52)]} style={{ fontSize: 15, fontWeight: 'bold' }}>{r.time || '•'}</Text>
          <Text color="#FBEFE2" maxLines={1} style={{ fontSize: 15 }}>{r.title}</Text>
        </Row>))}
    </Column>);
};
export default createWidget<WidgetProps>('PregledWidget', PregledWidget, { entries: [] });
