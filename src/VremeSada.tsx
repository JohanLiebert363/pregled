import { Box, Column, Image, Text } from '@expo/ui/jetpack-compose';
import { cornerRadius, fillMaxSize, openURL, padding } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { WeatherWidgetProps } from './widgetWeather';

// Funkcija se izvršava odvojeno od aplikacije, zato su sve vrednosti unutar nje.
const VremeSada = (props: WeatherWidgetProps, env: any) => {
  'widget';
  const now = Date.now() / 60000;
  const x = (props.hours || []).find(h => now < h.m + 60);
  const tall = ((env && env.heightDp) || 150) >= 135;
  return (
    <Box modifiers={[fillMaxSize(), cornerRadius(24), openURL('pregled://vreme')]}>
      <Image source={{ uri: x ? x.p : 'w_oblacno_noc' }} contentScale="crop" contentDescription={null} modifiers={[fillMaxSize()]} />
      <Column verticalArrangement="bottom" modifiers={[fillMaxSize(), padding(14, 12, 14, 12)]}>
        <Text color="#FFFFFF" maxLines={1} style={{ fontSize: 13, fontWeight: 'bold' }}>{props.place || 'Pregled'}</Text>
        <Text color="#E4F91C" maxLines={1} style={{ fontSize: x ? (tall ? 44 : 36) : 20, fontWeight: 'bold' }}>{x ? `${x.t}°` : 'Dodirni'}</Text>
        <Text color="#FFFFFF" maxLines={1} style={{ fontSize: 14, fontWeight: 'bold' }}>{x ? x.w : 'da učitaš prognozu'}</Text>
        {tall && x ? <Text color="#D8D8DA" maxLines={1} style={{ fontSize: 13 }}>{`${x.lo}° do ${x.hi}°`}</Text> : null}
      </Column>
    </Box>);
};
export default createWidget<WeatherWidgetProps>('VremeSada', VremeSada, { place: '', hours: [], days: [] });
