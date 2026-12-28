import { Box, Column, Image, Row, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, fillMaxWidth, height, openURL, padding, size, width } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { WeatherWidgetProps } from './widgetWeather';

// Funkcija se izvršava odvojeno od aplikacije, zato su sve vrednosti unutar nje.
const VremeDani = (props: WeatherWidgetProps, env: any) => {
  'widget';
  const now = Date.now() / 60000;
  const W = (env && env.widthDp) || 300, H = (env && env.heightDp) || 200;
  const x = (props.hours || []).find(h => now < h.m + 60);
  const top = 72, n = Math.max(1, Math.min(6, Math.floor((H - top - 14) / 30)));
  const days = x ? (props.days || []).slice(x.d + 1, x.d + 1 + n) : [];
  const name = W - 40 - 34 - 64 - 92;
  return (
    <Column modifiers={[fillMaxSize(), background('#0F0F10'), cornerRadius(24), openURL('pregled://vreme')]}>
      <Box modifiers={[fillMaxWidth(), height(top), cornerRadius(24)]}>
        <Image source={{ uri: x ? x.p : 'w_oblacno_noc' }} contentScale="crop" contentDescription={null} modifiers={[fillMaxWidth(), height(top)]} />
        <Row verticalAlignment="center" modifiers={[fillMaxWidth(), height(top), padding(20, 0, 20, 0)]}>
          <Column modifiers={[width(W - 120)]}>
            <Text color="#FFFFFF" maxLines={1} style={{ fontSize: 16, fontWeight: 'bold' }}>{x ? x.w : 'Nema prognoze'}</Text>
            <Text color="#E6E6E8" maxLines={1} style={{ fontSize: 13 }}>{x ? `${props.place}, ${x.lo}° do ${x.hi}°` : 'Dodirni da je učitaš'}</Text>
          </Column>
          <Text color="#E4F91C" maxLines={1} modifiers={[width(80)]} style={{ fontSize: 36, fontWeight: 'bold', textAlign: 'end' }}>{x ? `${x.t}°` : ''}</Text>
        </Row>
      </Box>
      <Column verticalArrangement="center" modifiers={[fillMaxSize(), padding(20, 4, 20, 6)]}>
        {days.map(d => (
          <Row key={d.n} verticalAlignment="center" modifiers={[fillMaxWidth(), height(30)]}>
            <Text color="#FFFFFF" maxLines={1} modifiers={[width(name)]} style={{ fontSize: 15, fontWeight: 'bold' }}>{d.n}</Text>
            <Image source={{ uri: d.i }} tint="#FFFFFF" contentDescription={null} modifiers={[size(22, 22)]} />
            <Text color="#A6A6AB" maxLines={1} modifiers={[width(64)]} style={{ fontSize: 13, textAlign: 'end' }}>{d.r >= 20 ? `${d.r}%` : ''}</Text>
            <Text color="#A6A6AB" maxLines={1} modifiers={[width(52)]} style={{ fontSize: 15, textAlign: 'end' }}>{`${d.lo}°`}</Text>
            <Text color="#E4F91C" maxLines={1} modifiers={[width(50)]} style={{ fontSize: 15, fontWeight: 'bold', textAlign: 'end' }}>{`${d.hi}°`}</Text>
          </Row>))}
      </Column>
    </Column>);
};
export default createWidget<WeatherWidgetProps>('VremeDani', VremeDani, { place: '', hours: [], days: [] });
