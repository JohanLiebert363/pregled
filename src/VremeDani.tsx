import { Box, Column, Image, Row, Spacer, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, fillMaxWidth, height, openURL, padding, size, width } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { WeatherWidgetProps } from './widgetWeather';

// Funkcija se izvršava odvojeno od aplikacije, zato su sve vrednosti unutar nje.
const VremeDani = (props: WeatherWidgetProps, env: any) => {
  'widget';
  const now = Date.now() / 60000;
  const W = (env && env.widthDp) || 300, H = (env && env.heightDp) || 200;
  const x = (props.hours || []).find(h => now < h.m + 60);
  const top = H >= 220 ? 76 : 60, n = Math.max(1, Math.min(7, Math.floor((H - top - 12) / 28)));
  const days = x ? (props.days || []).slice(x.d, x.d + n) : [];
  const row = Math.min(36, Math.floor((H - top - 12) / Math.max(1, days.length)));
  const min = Math.min(...days.map(d => d.lo)), max = Math.max(...days.map(d => d.hi));
  // Traka pokazuje raspon dana u odnosu na celu nedelju.
  const rain = W >= 300 ? 42 : 0, bar = W - 32 - 52 - 22 - rain - 38 - 40, px = (t: number) => Math.round(((t - min) / Math.max(1, max - min)) * (bar - 10));
  if (!x) return (
    <Box modifiers={[fillMaxSize(), cornerRadius(24), openURL('pregled://vreme')]}>
      <Image source={{ uri: 'w_oblacno_noc' }} contentScale="crop" contentDescription={null} modifiers={[fillMaxSize()]} />
      <Column verticalArrangement="bottom" modifiers={[fillMaxSize(), padding(18, 14, 18, 14)]}>
        <Text color="#E4F91C" maxLines={1} style={{ fontSize: 22, fontWeight: 'bold' }}>Nema prognoze</Text>
        <Text color="#FFFFFF" maxLines={1} style={{ fontSize: 14 }}>Dodirni da je učitaš</Text>
      </Column>
    </Box>);
  return (
    <Column modifiers={[fillMaxSize(), background('#0F0F10'), cornerRadius(24), openURL('pregled://vreme')]}>
      <Box modifiers={[fillMaxWidth(), height(top), cornerRadius(24)]}>
        <Image source={{ uri: x.p }} contentScale="crop" contentDescription={null} modifiers={[fillMaxWidth(), height(top)]} />
        <Row verticalAlignment="center" modifiers={[fillMaxWidth(), height(top), padding(18, 0, 18, 0)]}>
          <Column modifiers={[width(W - 126)]}>
            <Text color="#FFFFFF" maxLines={1} style={{ fontSize: 17, fontWeight: 'bold' }}>{x.w}</Text>
            <Text color="#E6E6E8" maxLines={1} style={{ fontSize: 13 }}>{props.place}</Text>
          </Column>
          <Text color="#E4F91C" maxLines={1} modifiers={[width(90)]} style={{ fontSize: top > 70 ? 42 : 34, fontWeight: 'bold', textAlign: 'end' }}>{`${x.t}°`}</Text>
        </Row>
      </Box>
      <Column verticalArrangement="center" modifiers={[fillMaxSize(), padding(16, 4, 16, 4)]}>
        {days.map((d, i) => (
          <Row key={d.n} verticalAlignment="center" modifiers={[fillMaxWidth(), height(row)]}>
            <Text color="#FFFFFF" maxLines={1} modifiers={[width(52)]} style={{ fontSize: 15, fontWeight: 'bold' }}>{i ? d.n : 'Danas'}</Text>
            <Image source={{ uri: d.i }} tint="#FFFFFF" contentDescription={null} modifiers={[size(22, 22)]} />
            {rain ? <Text color="#A6A6AB" maxLines={1} modifiers={[width(rain)]} style={{ fontSize: 13, textAlign: 'end' }}>{d.r >= 20 ? `${d.r}%` : ''}</Text> : null}
            <Text color="#A6A6AB" maxLines={1} modifiers={[width(38), padding(0, 0, 8, 0)]} style={{ fontSize: 15, textAlign: 'end' }}>{`${d.lo}°`}</Text>
            <Row modifiers={[width(bar), height(6), background('#2A2A2D'), cornerRadius(3)]}>
              <Spacer modifiers={[width(px(d.lo)), height(6)]} />
              <Box modifiers={[width(px(d.hi) - px(d.lo) + 10), height(6), background('#E4F91C'), cornerRadius(3)]} />
            </Row>
            <Text color="#FFFFFF" maxLines={1} modifiers={[width(40)]} style={{ fontSize: 15, fontWeight: 'bold', textAlign: 'end' }}>{`${d.hi}°`}</Text>
          </Row>))}
      </Column>
    </Column>);
};
export default createWidget<WeatherWidgetProps>('VremeDani', VremeDani, { place: '', hours: [], days: [] });
