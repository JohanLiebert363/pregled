import { Box, Column, Image, Row, Text } from '@expo/ui/jetpack-compose';
import { cornerRadius, fillMaxSize, fillMaxWidth, openURL, padding, size, width } from '@expo/ui/jetpack-compose/modifiers';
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
  return (
    <Box modifiers={[fillMaxSize(), cornerRadius(24), openURL('pregled://vreme')]}>
      <Image source={{ uri: x ? x.p : 'w_oblacno_noc' }} contentScale="crop" contentDescription={null} modifiers={[fillMaxSize()]} />
      <Column modifiers={[fillMaxSize(), padding(14, 12, 14, 0)]}>
        <Row verticalAlignment="center" modifiers={[fillMaxWidth()]}>
          <Text color="#FFFFFF" maxLines={1} modifiers={[width(W - 28 - 24)]} style={{ fontSize: 14, fontWeight: 'bold' }}>{props.place || 'Pregled'}</Text>
          {x ? <Image source={{ uri: x.i }} tint="#FFFFFF" contentDescription={null} modifiers={[size(24, 24)]} /> : null}
        </Row>
      </Column>
      <Column verticalArrangement="bottom" modifiers={[fillMaxSize(), padding(14, 0, 14, 12)]}>
        <Text color="#E4F91C" maxLines={1} style={{ fontSize: x ? (tall ? 52 : 38) : 22, fontWeight: 'bold' }}>{x ? `${x.t}°` : 'Dodirni'}</Text>
        {tall || !x ? <Text color="#FFFFFF" maxLines={2} style={{ fontSize: 15, fontWeight: 'bold' }}>{x ? x.w : 'da učitaš prognozu'}</Text> : null}
        {x ? <Text color="#E6E6E8" maxLines={1} style={{ fontSize: 13 }}>{note}</Text> : null}
      </Column>
    </Box>);
};
export default createWidget<WeatherWidgetProps>('VremeSada', VremeSada, { place: '', hours: [], days: [] });
