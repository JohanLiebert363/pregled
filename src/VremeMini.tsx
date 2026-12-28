import { Box, Column, Image, Row, Spacer, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, openURL, padding, size, width } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { WeatherWidgetProps } from './widgetWeather';

// Funkcija se izvršava odvojeno od aplikacije, zato su sve vrednosti unutar nje.
const VremeMini = (props: WeatherWidgetProps, env: any) => {
  'widget';
  const now = Date.now() / 60000;
  const W = (env && env.widthDp) || 160, H = (env && env.heightDp) || 70, L = props.look;
  const hours = (props.hours || []).filter(h => now < h.m + 60), x = hours[0];
  const photo = !L || L.photo, light = !!L && !photo && (L.m === 'light' || (L.m === 'sys' && !!env && env.colorScheme === 'light') || (L.m === 'sun' && !!x && !x.n));
  const on = light ? '#121214' : '#FFFFFF', soft = light ? '#45474D' : '#E6E6E8', acc = L ? (light ? L.accL : L.acc) : '#E4F91C', back = (light ? '#FFFFFF' : '#0F0F10') + (L ? L.a : 'FF');
  const wet = hours.slice(0, 12).findIndex(h => h.r >= 50), tall = H >= 58, icon = W >= 130 ? 28 : 22, chars = x ? `${x.t}`.length : 1, num = W >= 130 ? 14 + chars * 17 : 12 + chars * 14, text = W - 24 - icon - num - 14;
  const note = !x ? '' : wet > 0 ? `${text >= 78 ? 'Padavine ' : ''}od ${hours[wet].h}` : wet === 0 ? `Padavine ${x.r}%` : `${x.lo}° do ${x.hi}°`;
  return (
    <Box modifiers={photo ? [fillMaxSize(), cornerRadius(L ? L.r : 24), openURL('pregled://vreme')] : [fillMaxSize(), background(back), cornerRadius(L ? L.r : 24), openURL('pregled://vreme')]}>
      {photo ? <Image source={{ uri: x ? x.p : 'w_oblacno_noc' }} contentScale="crop" contentDescription={null} modifiers={[fillMaxSize()]} /> : null}
      <Column verticalArrangement="center" modifiers={photo ? [fillMaxSize(), background('#0F0F1059'), padding(12, 0, 12, 0)] : [fillMaxSize(), padding(12, 0, 12, 0)]}>
        {x ? <Row verticalAlignment="center">
          <Image source={{ uri: x.i }} tint={on} contentDescription={x.w} modifiers={[size(icon, icon)]} />
          <Spacer modifiers={[width(6)]} />
          <Text color={acc} maxLines={1} modifiers={[width(num)]} style={{ fontSize: W >= 130 ? 28 : 22, fontWeight: 'bold' }}>{`${x.t}°`}</Text>
          {text >= 44 ? <Spacer modifiers={[width(4)]} /> : null}
          {text >= 44 ? <Column modifiers={[width(text)]}>
            <Text color={on} maxLines={1} style={{ fontSize: x.w.length * 8 > text ? 12 : 14, fontWeight: 'bold' }}>{x.w}</Text>
            {tall ? <Text color={soft} maxLines={1} style={{ fontSize: 12 }}>{note}</Text> : null}
          </Column> : null}
        </Row> : <Text color={on} maxLines={2} style={{ fontSize: 14, fontWeight: 'bold' }}>Dodirni da učitaš prognozu</Text>}
      </Column>
    </Box>);
};
export default createWidget<WeatherWidgetProps>('VremeMini', VremeMini, { place: '', hours: [], days: [] });
