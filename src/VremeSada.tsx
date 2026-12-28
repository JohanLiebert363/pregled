import { Box, Column, Image, Row, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, fillMaxWidth, openURL, padding, size, width } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { WeatherWidgetProps } from './widgetWeather';

// Funkcija se izvršava odvojeno od aplikacije, zato su sve vrednosti unutar nje.
const VremeSada = (props: WeatherWidgetProps, env: any) => {
  'widget';
  const now = Date.now() / 60000;
  const W = (env && env.widthDp) || 150, tall = ((env && env.heightDp) || 150) >= 135;
  const hours = (props.hours || []).filter(h => now < h.m + 60), x = hours[0];
  // Najkorisnija rečenica za ovaj trenutak: kiša u narednih 12 sati, inače raspon za dan.
  const wet = hours.slice(0, 12).findIndex(h => h.r >= 50);
  const note = !x ? '' : wet > 0 ? `Padavine ${W < 140 ? '' : 'od '}${hours[wet].h}` : wet === 0 ? `Padavine ${x.r}%` : `${x.lo}° do ${x.hi}°`;
  // Preko fotografije je tekst uvek beo.
  const L = props.look; const photo = !L || L.photo, light = !!L && (L.m === 'light' || (L.m === 'sys' && !!env && env.colorScheme === 'light') || (L.m === 'sun' && !!x && !x.n));
  const on = light && !photo ? '#121214' : '#FFFFFF', soft = light && !photo ? '#595C63' : '#E6E6E8', acc = L ? (light && !photo ? L.accL : L.acc) : '#E4F91C', back = (light ? '#FFFFFF' : '#0F0F10') + (L ? L.a : 'FF'), round = L ? L.r : 24;
  return (
    <Box modifiers={photo ? [fillMaxSize(), cornerRadius(round), openURL('pregled://vreme')] : [fillMaxSize(), background(back), cornerRadius(round), openURL('pregled://vreme')]}>
      {photo ? <Image source={{ uri: x ? x.p : 'w_oblacno_noc' }} contentScale="crop" contentDescription={null} modifiers={[fillMaxSize()]} /> : null}
      <Column modifiers={[fillMaxSize(), padding(14, 12, 14, 0)]}>
        <Row verticalAlignment="center" modifiers={[fillMaxWidth()]}>
          <Text color={on} maxLines={1} modifiers={[width(W - 28 - 24)]} style={{ fontSize: 14, fontWeight: 'bold' }}>{props.place || 'Pregled'}</Text>
          {x ? <Image source={{ uri: x.i }} tint={on} contentDescription={null} modifiers={[size(24, 24)]} /> : null}
        </Row>
      </Column>
      <Column verticalArrangement="bottom" modifiers={[fillMaxSize(), padding(14, 0, 14, 12)]}>
        <Text color={acc} maxLines={1} style={{ fontSize: x ? (tall ? 52 : 38) : 22, fontWeight: 'bold' }}>{x ? `${x.t}°` : 'Dodirni'}</Text>
        {tall || !x ? <Text color={on} maxLines={2} style={{ fontSize: 15, fontWeight: 'bold' }}>{x ? x.w : 'da učitaš prognozu'}</Text> : null}
        {x ? <Text color={soft} maxLines={1} style={{ fontSize: 13 }}>{note}</Text> : null}
      </Column>
    </Box>);
};
export default createWidget<WeatherWidgetProps>('VremeSada', VremeSada, { place: '', hours: [], days: [] });
