import { Box, Column, Image, Row, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, fillMaxWidth, openURL, padding, size, width } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { WeatherWidgetProps } from './widgetWeather';

// Funkcija se izvršava odvojeno od aplikacije, zato su sve vrednosti unutar nje.
const VremeSada = (props: WeatherWidgetProps, env: any) => {
  'widget';
  const now = Date.now() / 60000;
  const W = (env && env.widthDp) || 150, H = (env && env.heightDp) || 150, L = props.look;
  const S = (L && L.s) || { now: 'Sada', today: 'Danas', rain: 'Padavine', rainFrom: 'Padavine od {0}', from: 'od {0}', range: '{0}° do {1}°', none: 'Nema prognoze', tap: 'Dodirni da je učitaš' };
  // Od najmanjeg do najvećeg: prvo otpada opis, pa mesto, pa raspon. Broj raste sa widgetom.
  const tall = H >= 135, head = H >= 84, foot = H >= 104 && W >= 90, big = Math.round(Math.max(26, Math.min(110, Math.min(W * 0.36, (H - (head ? 26 : 0) - (foot ? 18 : 0) - (tall ? 20 : 0) - 24) * 0.78)))), more = Math.min(1.5, Math.max(1, big / 60)), side = W < 90 ? 10 : 14;
  const hours = (props.hours || []).filter(h => now < h.m + 60), x = hours[0];
  // Najkorisnija rečenica za ovaj trenutak: kiša u narednih 12 sati, inače raspon za dan.
  const wet = hours.slice(0, 12).findIndex(h => h.r >= 50);
  const note = !x ? '' : wet > 0 ? (W < 150 ? S.from : S.rainFrom).replace('{0}', hours[wet].h) : wet === 0 ? `${S.rain} ${x.r}%` : S.range.replace('{0}', `${x.lo}`).replace('{1}', `${x.hi}`);
  // Preko fotografije je tekst uvek beo.
  const photo = !L || L.photo, light = !!L && (L.m === 'light' || (L.m === 'sys' && !!env && env.colorScheme === 'light') || (L.m === 'sun' && !!x && !x.n));
  const on = light && !photo ? '#121214' : '#FFFFFF', soft = light && !photo ? '#595C63' : '#E6E6E8', acc = L ? (light && !photo ? L.accL : L.acc) : '#E4F91C', back = (light ? '#FFFFFF' : '#0F0F10') + (L ? L.a : 'FF'), round = L ? L.r : 24;
  return (
    <Box modifiers={photo ? [fillMaxSize(), cornerRadius(round), openURL('pregled://vreme')] : [fillMaxSize(), background(back), cornerRadius(round), openURL('pregled://vreme')]}>
      {photo ? <Image source={{ uri: x ? x.p : 'w_oblacno_noc' }} contentScale="crop" contentDescription={null} modifiers={[fillMaxSize()]} /> : null}
      {head || !x ? <Column modifiers={[fillMaxSize(), padding(side, 12, side, 0)]}>
        <Row verticalAlignment="center" modifiers={[fillMaxWidth()]}>
          <Text color={on} maxLines={1} modifiers={[width(W - side * 2 - 24)]} style={{ fontSize: 14, fontWeight: 'bold' }}>{W < 100 ? '' : props.place || 'Pregled'}</Text>
          {x ? <Image source={{ uri: x.i }} tint={on} contentDescription={null} modifiers={[size(24, 24)]} /> : null}
        </Row>
      </Column> : null}
      <Column verticalArrangement={head || !x ? 'bottom' : 'center'} modifiers={[fillMaxSize(), padding(side, 0, side, head ? 12 : 0)]}>
        {x ? <Row verticalAlignment="center">
          <Text color={acc} maxLines={1} style={{ fontSize: big, fontWeight: 'bold' }}>{`${x.t}°`}</Text>
          {!head && W >= 110 ? <Image source={{ uri: x.i }} tint={on} contentDescription={x.w} modifiers={[size(28, 28)]} /> : null}
        </Row> : <Text color={acc} maxLines={1} style={{ fontSize: W < 120 ? 14 : 18, fontWeight: 'bold' }}>{S.none}</Text>}
        {x && tall ? <Text color={on} maxLines={1} style={{ fontSize: Math.min(Math.round(15 * more), Math.floor((W - side * 2) / (x.w.length * 0.58))), fontWeight: 'bold' }}>{x.w}</Text> : null}
        {!x ? <Text color={on} maxLines={2} style={{ fontSize: 13 }}>{S.tap}</Text> : foot ? <Text color={soft} maxLines={1} style={{ fontSize: Math.round(13 * more) }}>{note}</Text> : null}
      </Column>
    </Box>);
};
export default createWidget<WeatherWidgetProps>('VremeSada', VremeSada, { place: '', hours: [], days: [] });
