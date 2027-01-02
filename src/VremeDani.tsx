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
  const L = props.look;
  const S = (L && L.s) || { now: 'Sada', today: 'Danas', rain: 'Padavine', rainFrom: 'Padavine od {0}', from: 'od {0}', range: '{0}° do {1}°', none: 'Nema prognoze', tap: 'Dodirni da je učitaš' };
  const photo = !L || L.photo, light = !!L && (L.m === 'light' || (L.m === 'sys' && !!env && env.colorScheme === 'light') || (L.m === 'sun' && !!x && !x.n));
  const on = light ? '#121214' : '#FFFFFF', soft = light ? '#595C63' : '#A6A6AB', acc = L ? (light ? L.accL : L.acc) : '#E4F91C', back = (light ? '#FFFFFF' : '#0F0F10') + (L ? L.a : 'FF'), round = L ? L.r : 24;
  const head = photo || !light ? '#FFFFFF' : on, headAcc = photo && L ? L.acc : acc;
  // Zaglavlje je prvo što se smanjuje, a na sasvim niskom widgetu ostaje samo ono.
  const top = H < 100 ? H : H >= 320 ? 96 : H >= 220 ? 76 : H >= 170 ? 60 : 48, n = H < 100 ? 0 : Math.max(1, Math.min(7, Math.floor((H - top - 12) / 28)));
  const days = x ? (props.days || []).slice(x.d, x.d + n) : [];
  const row = Math.min(60, Math.floor((H - top - 12) / Math.max(1, days.length)));
  const min = Math.min(...days.map(d => d.lo)), max = Math.max(...days.map(d => d.hi));
  // Traka pokazuje raspon dana u odnosu na celu nedelju.
  const font = row >= 44 ? 17 : 15, side = W < 200 ? 10 : 16, name = Math.min(row >= 44 ? 62 : 52, Math.max(W < 150 ? 28 : 34, W - side * 2 - 22 - 78)), rain = W >= 300 ? 42 : 0, slim = W < 150, free = W - side * 2 - name - 22 - rain - (slim ? 40 : 78), bar = free >= 30 ? free : 0, gap = bar ? 0 : Math.max(0, free), px = (t: number) => Math.round(((t - min) / Math.max(1, max - min)) * (bar - 10));
  if (!x) return (
    <Box modifiers={[fillMaxSize(), cornerRadius(round), openURL('pregled://vreme')]}>
      <Image source={{ uri: 'w_oblacno_noc' }} contentScale="crop" contentDescription={null} modifiers={[fillMaxSize()]} />
      <Column verticalArrangement="bottom" modifiers={[fillMaxSize(), padding(18, 14, 18, 14)]}>
        <Text color="#E4F91C" maxLines={1} style={{ fontSize: W < 180 ? 15 : 22, fontWeight: 'bold' }}>{S.none}</Text>
        <Text color="#FFFFFF" maxLines={1} style={{ fontSize: 14 }}>{S.tap}</Text>
      </Column>
    </Box>);
  return (
    <Column modifiers={[fillMaxSize(), background(back), cornerRadius(round), openURL('pregled://vreme')]}>
      <Box modifiers={[fillMaxWidth(), height(top), cornerRadius(round)]}>
        {photo ? <Image source={{ uri: x.p }} contentScale="crop" contentDescription={null} modifiers={[fillMaxWidth(), height(top)]} /> : null}
        <Row verticalAlignment="center" modifiers={[fillMaxWidth(), height(top), padding(side + 2, 0, side + 2, 0)]}>
          {W < 150 ? <Image source={{ uri: x.i }} tint={head} contentDescription={x.w} modifiers={[size(24, 24)]} /> : null}
          {W < 150 ? <Spacer modifiers={[width(W - side * 2 - 88)]} /> : <Column modifiers={[width(W - side * 2 - 4 - (W < 200 ? 60 : 90))]}>
            <Text color={head} maxLines={1} style={{ fontSize: W < 200 ? 14 : 17, fontWeight: 'bold' }}>{x.w}</Text>
            <Text color={photo ? '#E6E6E8' : soft} maxLines={1} style={{ fontSize: 13 }}>{props.place}</Text>
          </Column>}
          <Text color={headAcc} maxLines={1} modifiers={[width(W < 200 ? 60 : 90)]} style={{ fontSize: W < 200 ? 28 : top > 70 ? 42 : 34, fontWeight: 'bold', textAlign: 'end' }}>{`${x.t}°`}</Text>
        </Row>
      </Box>
      {n ? <Column verticalArrangement="center" modifiers={[fillMaxSize(), padding(side, 4, side, 4)]}>
        {days.map((d, i) => (
          <Row key={d.n} verticalAlignment="center" modifiers={[fillMaxWidth(), height(row)]}>
            <Text color={on} maxLines={1} modifiers={[width(name)]} style={{ fontSize: name < 46 ? 13 : font, fontWeight: 'bold' }}>{i ? d.n : name < 46 ? S.today.slice(0, 3) : S.today}</Text>
            <Image source={{ uri: d.i }} tint={on} contentDescription={null} modifiers={[size(22, 22)]} />
            {rain ? <Text color={soft} maxLines={1} modifiers={[width(rain)]} style={{ fontSize: 13, textAlign: 'end' }}>{d.r >= 20 ? `${d.r}%` : ''}</Text> : null}
            {gap ? <Spacer modifiers={[width(gap)]} /> : null}
            {slim ? null : <Text color={soft} maxLines={1} modifiers={[width(38), padding(0, 0, 8, 0)]} style={{ fontSize: 15, textAlign: 'end' }}>{`${d.lo}°`}</Text>}
            {bar ? <Row modifiers={[width(bar), height(6), background(light ? '#D3D7DD' : '#2A2A2D'), cornerRadius(3)]}>
              <Spacer modifiers={[width(px(d.lo)), height(6)]} />
              <Box modifiers={[width(px(d.hi) - px(d.lo) + 10), height(6), background(acc), cornerRadius(3)]} />
            </Row> : null}
            <Text color={on} maxLines={1} modifiers={[width(40)]} style={{ fontSize: 15, fontWeight: 'bold', textAlign: 'end' }}>{`${d.hi}°`}</Text>
          </Row>))}
      </Column> : null}
    </Column>);
};
export default createWidget<WeatherWidgetProps>('VremeDani', VremeDani, { place: '', hours: [], days: [] });
