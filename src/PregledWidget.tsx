import { Box, Column, Image, Row, Spacer, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxHeight, fillMaxSize, fillMaxWidth, height, openURL, padding, width } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { WidgetProps } from './widgetData';

// Funkcija se izvršava odvojeno od aplikacije, zato su sve vrednosti unutar nje.
const PregledWidget = (props: WidgetProps, env: any) => {
  'widget';
  const now = Date.now() / 60000;
  const W = (env && env.widthDp) || 320, H = (env && env.heightDp) || 150;
  const list = props.entries || [];
  let e = list[0];
  for (const x of list) if (x.min <= now) e = x;
  if (!e) e = { min: 0, slot: 'vece', hello: 'Pregled', lead: 'Dodirni da učitaš svoj dan.', rows: [] };
  const photo = W >= 300 ? 112 : 88, text = W - photo - 38;
  // Niski widget prima samo rečenicu, a visok i dugmad na dnu.
  const buttons = H >= 200, room = H - 24 - 18 - (buttons ? 50 : 0), big = room >= 100;
  const long = e.lead.length > (text / (big ? 9 : 8)) * 2, leadH = (long ? 3 : 2) * (big ? 21 : 18);
  const rows = e.rows.slice(0, Math.max(0, Math.min(5, Math.floor((room - leadH - 8) / 24))));
  const links: [string, string][] = [['Obaveze', 'pregled://obaveze'], ['Glasom', 'pregled://asistent'], ['Etcode', 'pregled://etcode']];
  const button = Math.floor((W - 24 - 16) / 3);
  return (
    <Column modifiers={[fillMaxSize(), background('#0F0F10'), cornerRadius(24), padding(12, 12, 12, 12), openURL('pregled://pregled')]}>
      <Row modifiers={[fillMaxWidth(), height(H - 24 - (buttons ? 50 : 0))]}>
        <Box modifiers={[width(photo), fillMaxHeight(), cornerRadius(18), openURL('pregled://vreme')]}>
          <Image source={{ uri: e.p || 'w_oblacno_noc' }} contentScale="crop" contentDescription={null} modifiers={[fillMaxSize()]} />
          <Column verticalArrangement="bottom" modifiers={[fillMaxSize(), padding(12, 10, 8, 10)]}>
            <Text color="#E4F91C" maxLines={1} style={{ fontSize: photo > 100 ? 38 : 30, fontWeight: 'bold' }}>{e.t === undefined ? '' : `${e.t}°`}</Text>
            <Text color="#FFFFFF" maxLines={1} style={{ fontSize: 13, fontWeight: 'bold' }}>{e.w || ''}</Text>
          </Column>
        </Box>
        <Spacer modifiers={[width(14)]} />
        <Column verticalArrangement="center" modifiers={[width(text), fillMaxHeight()]}>
          <Text color="#A6A6AB" maxLines={1} style={{ fontSize: 13 }}>{e.hello}</Text>
          <Text color="#FFFFFF" maxLines={long ? 3 : 2} style={{ fontSize: big ? 17 : 15, fontWeight: 'bold' }}>{e.lead}</Text>
          {rows.length ? <Spacer modifiers={[height(6)]} /> : null}
          {rows.map(r => (
            <Row key={r.id} verticalAlignment="center" modifiers={[fillMaxWidth(), height(24)]}>
              <Text color="#E4F91C" maxLines={1} modifiers={[width(r.time ? 46 : 14)]} style={{ fontSize: 14, fontWeight: 'bold' }}>{r.time || '•'}</Text>
              <Text color="#FFFFFF" maxLines={1} style={{ fontSize: 14 }}>{r.title}</Text>
            </Row>))}
        </Column>
      </Row>
      {buttons ? <Spacer modifiers={[height(10)]} /> : null}
      {buttons ? <Row modifiers={[fillMaxWidth()]}>
        {links.map(([label, url], i) => (
          <Row key={label}>
            {i ? <Spacer modifiers={[width(8)]} /> : null}
            <Column verticalArrangement="center" horizontalAlignment="center" modifiers={[width(button), height(40), background(i ? '#2A2A2D' : '#E4F91C'), cornerRadius(20), openURL(url)]}>
              <Text color={i ? '#FFFFFF' : '#101102'} maxLines={1} style={{ fontSize: 14, fontWeight: 'bold' }}>{label}</Text>
            </Column>
          </Row>))}
      </Row> : null}
    </Column>);
};
export default createWidget<WidgetProps>('PregledWidget', PregledWidget, { entries: [] });
