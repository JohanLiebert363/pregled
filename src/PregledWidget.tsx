import { Box, Column, Image, Row, Spacer, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxHeight, fillMaxSize, fillMaxWidth, height, openURL, padding, size, width } from '@expo/ui/jetpack-compose/modifiers';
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
  const tile = W >= 300 ? 112 : 88, text = W - tile - 38;
  const L = props.look; const photo = !L || L.photo, light = !!L && (L.m === 'light' || (L.m === 'sys' && !!env && env.colorScheme === 'light') || (L.m === 'sun' && !!e && !e.n));
  const on = light ? '#121214' : '#FFFFFF', soft = light ? '#595C63' : '#A6A6AB', acc = L ? (light ? L.accL : L.acc) : '#E4F91C', back = (light ? '#FFFFFF' : '#0F0F10') + (L ? L.a : 'FF'), round = L ? L.r : 24;
  const links: [string, string][] = L ? L.links : [['Obaveze', 'pregled://obaveze'], ['Glasom', 'pregled://asistent'], ['Etcode', 'pregled://etcode']];
  // Niski widget prima samo rečenicu, a visok i dugmad na dnu.
  const buttons = H >= 200 && links.length > 0, room = H - 24 - 18 - (buttons ? 50 : 0), big = room >= 100;
  const long = e.lead.length > (text / (big ? 9 : 8)) * 2, leadH = (long ? 3 : 2) * (big ? 21 : 18);
  const rows = e.rows.slice(0, Math.max(0, Math.min(5, Math.floor((room - leadH - 8) / 24))));
  const button = Math.floor((W - 24 - 8 * (links.length - 1)) / Math.max(1, links.length));
  return (
    <Column modifiers={[fillMaxSize(), background(back), cornerRadius(round), padding(12, 12, 12, 12), openURL('pregled://pregled')]}>
      <Row modifiers={[fillMaxWidth(), height(H - 24 - (buttons ? 50 : 0))]}>
        <Box modifiers={[width(tile), fillMaxHeight(), background(light ? '#E3E6EA' : '#2A2A2D'), cornerRadius(Math.max(6, round - 6)), openURL('pregled://vreme')]}>
          {photo ? <Image source={{ uri: e.p || 'w_oblacno_noc' }} contentScale="crop" contentDescription={null} modifiers={[fillMaxSize()]} /> : null}
          {!photo && e.i ? <Column modifiers={[fillMaxSize(), padding(12, 12, 8, 0)]}><Image source={{ uri: e.i }} tint={on} contentDescription={null} modifiers={[size(30, 30)]} /></Column> : null}
          <Column verticalArrangement="bottom" modifiers={[fillMaxSize(), padding(12, 10, 8, 10)]}>
            <Text color={photo && L ? L.acc : acc} maxLines={1} style={{ fontSize: tile > 100 ? 38 : 30, fontWeight: 'bold' }}>{e.t === undefined ? '' : `${e.t}°`}</Text>
            <Text color={photo ? '#FFFFFF' : on} maxLines={1} style={{ fontSize: 13, fontWeight: 'bold' }}>{e.w || ''}</Text>
          </Column>
        </Box>
        <Spacer modifiers={[width(14)]} />
        <Column verticalArrangement="center" modifiers={[width(text), fillMaxHeight()]}>
          <Text color={soft} maxLines={1} style={{ fontSize: 13 }}>{e.hello}</Text>
          <Text color={on} maxLines={long ? 3 : 2} style={{ fontSize: big ? 17 : 15, fontWeight: 'bold' }}>{e.lead}</Text>
          {rows.length ? <Spacer modifiers={[height(6)]} /> : null}
          {rows.map(r => (
            <Row key={r.id} verticalAlignment="center" modifiers={[fillMaxWidth(), height(24)]}>
              <Text color={acc} maxLines={1} modifiers={[width(r.time ? 46 : 14)]} style={{ fontSize: 14, fontWeight: 'bold' }}>{r.time || '•'}</Text>
              <Text color={on} maxLines={1} style={{ fontSize: 14 }}>{r.title}</Text>
            </Row>))}
        </Column>
      </Row>
      {buttons ? <Spacer modifiers={[height(10)]} /> : null}
      {buttons ? <Row modifiers={[fillMaxWidth()]}>
        {links.map(([label, url], i) => (
          <Row key={label}>
            {i ? <Spacer modifiers={[width(8)]} /> : null}
            <Column verticalArrangement="center" horizontalAlignment="center" modifiers={[width(button), height(40), background(i ? (light ? '#E3E6EA' : '#2A2A2D') : L ? L.acc : '#E4F91C'), cornerRadius(20), openURL(url)]}>
              <Text color={i ? on : '#101102'} maxLines={1} style={{ fontSize: 14, fontWeight: 'bold' }}>{label}</Text>
            </Column>
          </Row>))}
      </Row> : null}
    </Column>);
};
export default createWidget<WidgetProps>('PregledWidget', PregledWidget, { entries: [] });
