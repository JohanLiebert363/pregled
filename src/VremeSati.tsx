import { Box, Column, Image, Row, Spacer, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, fillMaxWidth, height, openURL, padding, size, width } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { WeatherWidgetProps } from './widgetWeather';

// Funkcija se izvršava odvojeno od aplikacije, zato su sve vrednosti unutar nje.
const VremeSati = (props: WeatherWidgetProps, env: any) => {
  'widget';
  const now = Date.now() / 60000;
  const W = (env && env.widthDp) || 300, H = (env && env.heightDp) || 130;
  const inner = W - 20, n = Math.max(4, Math.min(8, Math.floor(inner / 48))), col = Math.floor(inner / n);
  const list = (props.hours || []).filter(h => now < h.m + 60).slice(0, n);
  const x = list[0], tall = H >= 145;
  // Temperatura stoji više kad je toplije, pa se niz čita kao kriva.
  const temps = list.map(h => h.t), hi = Math.max(...temps), lo = Math.min(...temps);
  const lift = Math.max(0, Math.min(30, H - (tall ? 132 : 106)));
  const drop = (t: number) => (hi === lo ? 0 : Math.round(((hi - t) / Math.max(hi - lo, 3)) * lift));
  return (
    <Box modifiers={[fillMaxSize(), cornerRadius(24), openURL('pregled://vreme')]}>
      <Image source={{ uri: x ? x.p : 'w_oblacno_noc' }} contentScale="crop" contentDescription={null} modifiers={[fillMaxSize()]} />
      {x ? <Column modifiers={[fillMaxSize(), background('#0F0F10A6'), padding(10, 10, 10, 8)]}>
        <Row verticalAlignment="center" modifiers={[fillMaxWidth(), padding(8, 0, 8, 0)]}>
          <Text color="#E4F91C" maxLines={1} modifiers={[width(tall ? 62 : 50)]} style={{ fontSize: tall ? 34 : 26, fontWeight: 'bold' }}>{`${x.t}°`}</Text>
          <Column modifiers={[width(inner - 16 - (tall ? 62 : 50))]}>
            <Text color="#FFFFFF" maxLines={1} style={{ fontSize: 15, fontWeight: 'bold' }}>{tall ? x.w : `${x.w}, ${props.place}`}</Text>
            {tall ? <Text color="#D8D8DA" maxLines={1} style={{ fontSize: 13 }}>{`${props.place}, ${x.lo}° do ${x.hi}°`}</Text> : null}
          </Column>
        </Row>
        <Spacer modifiers={[height(tall ? 6 : 2)]} />
        <Row modifiers={[fillMaxWidth()]}>
          {list.map((h, i) => (
            <Column key={h.m} horizontalAlignment="center" modifiers={[width(col)]}>
              <Text color={i ? '#D8D8DA' : '#E4F91C'} maxLines={1} style={{ fontSize: 12, fontWeight: i ? 'normal' : 'bold' }}>{i ? h.h : 'Sada'}</Text>
              <Spacer modifiers={[height(2 + drop(h.t))]} />
              <Text color={i ? '#FFFFFF' : '#E4F91C'} maxLines={1} style={{ fontSize: 15, fontWeight: 'bold' }}>{`${h.t}°`}</Text>
              <Image source={{ uri: h.i }} tint={i ? '#FFFFFF' : '#E4F91C'} contentDescription={h.w} modifiers={[size(22, 22)]} />
              {tall ? <Text color="#D8D8DA" maxLines={1} style={{ fontSize: 11 }}>{h.r >= 20 ? `${h.r}%` : ''}</Text> : null}
            </Column>))}
        </Row>
      </Column> : <Column verticalArrangement="bottom" modifiers={[fillMaxSize(), padding(18, 14, 18, 14)]}>
        <Text color="#E4F91C" maxLines={1} style={{ fontSize: 22, fontWeight: 'bold' }}>Nema prognoze</Text>
        <Text color="#FFFFFF" maxLines={1} style={{ fontSize: 14 }}>Dodirni da je učitaš</Text>
      </Column>}
    </Box>);
};
export default createWidget<WeatherWidgetProps>('VremeSati', VremeSati, { place: '', hours: [], days: [] });
