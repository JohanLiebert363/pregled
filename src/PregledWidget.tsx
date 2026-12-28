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
  return (
    <Column modifiers={[fillMaxSize(), background('#0F0F10'), cornerRadius(24), padding(18, 14, 18, 12), openURL('pregled://')]}>
      <Text color="#A6A6AB" maxLines={1} style={{ fontSize: 13 }}>{e.hello}</Text>
      <Spacer modifiers={[height(2)]} />
      <Text color="#FFFFFF" maxLines={3} style={{ fontSize: 21, fontWeight: 'bold' }}>{e.lead}</Text>
      <Spacer modifiers={[height(8)]} />
      {e.rows.map(r => (
        <Row key={r.id} modifiers={[fillMaxWidth(), padding(0, 2, 0, 2)]}>
          <Text color="#E4F91C" maxLines={1} modifiers={[width(52)]} style={{ fontSize: 15, fontWeight: 'bold' }}>{r.time || '•'}</Text>
          <Text color="#FFFFFF" maxLines={1} style={{ fontSize: 15 }}>{r.title}</Text>
        </Row>))}
    </Column>);
};
export default createWidget<WidgetProps>('PregledWidget', PregledWidget, { entries: [] });
