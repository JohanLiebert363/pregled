import { Column, Image, Row, Spacer, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, fillMaxWidth, height, openURL, padding, size, width } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { WeatherWidgetProps } from './widgetWeather';

// Funkcija se izvršava odvojeno od aplikacije, zato su sve vrednosti unutar nje.
const VremeSati = (props: WeatherWidgetProps, env: any) => {
  'widget';
  const now = Date.now() / 60000;
  const W = (env && env.widthDp) || 300, H = (env && env.heightDp) || 130;
  const inner = W - 24, n = Math.max(4, Math.min(8, Math.floor(inner / 50))), col = Math.floor(inner / n);
  const list = (props.hours || []).filter(h => now < h.m + 60).slice(0, n);
  const x = list[0];
  const tall = H >= 150;
  return (
    <Column verticalArrangement="center" modifiers={[fillMaxSize(), background('#0F0F10'), cornerRadius(24), padding(12, 10, 12, 10), openURL('pregled://vreme')]}>
      <Row verticalAlignment="center" modifiers={[fillMaxWidth(), padding(6, 0, 6, 0)]}>
        <Column modifiers={[width(inner - 84)]}>
          <Text color="#FFFFFF" maxLines={1} style={{ fontSize: 15, fontWeight: 'bold' }}>{x ? x.w : 'Nema prognoze'}</Text>
          {x && H < 135 ? null : <Text color="#A6A6AB" maxLines={1} style={{ fontSize: 12 }}>{x ? `${props.place}, ${x.lo}° do ${x.hi}°` : 'Dodirni da je učitaš'}</Text>}
        </Column>
        <Text color="#E4F91C" maxLines={1} modifiers={[width(72)]} style={{ fontSize: H < 135 ? 24 : 30, fontWeight: 'bold', textAlign: 'end' }}>{x ? `${x.t}°` : ''}</Text>
      </Row>
      <Spacer modifiers={[height(tall ? 12 : 4)]} />
      <Row modifiers={[fillMaxWidth()]}>
        {list.map((h, i) => (
          <Column key={h.m} horizontalAlignment="center" modifiers={i ? [width(col), padding(0, 5, 0, 5)] : [width(col), background('#E4F91C'), cornerRadius(16), padding(0, 5, 0, 5)]}>
            <Text color={i ? '#A6A6AB' : '#101102'} maxLines={1} style={{ fontSize: 12, fontWeight: i ? 'normal' : 'bold' }}>{i ? h.h : 'Sada'}</Text>
            <Image source={{ uri: h.i }} tint={i ? '#FFFFFF' : '#101102'} contentDescription={h.w} modifiers={[size(22, 22)]} />
            <Text color={i ? '#FFFFFF' : '#101102'} maxLines={1} style={{ fontSize: 14, fontWeight: 'bold' }}>{`${h.t}°`}</Text>
            {tall ? <Text color={i ? '#A6A6AB' : '#101102'} maxLines={1} style={{ fontSize: 11 }}>{`${h.r}%`}</Text> : null}
          </Column>))}
      </Row>
    </Column>);
};
export default createWidget<WeatherWidgetProps>('VremeSati', VremeSati, { place: '', hours: [], days: [] });
