import { Box, Column, Image, Row, Spacer, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, openURL, padding, size, width } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { WeatherWidgetProps } from './widgetWeather';

// Funkcija se izvršava odvojeno od aplikacije, zato su sve vrednosti unutar nje.
const VremeMini = (props: WeatherWidgetProps, env: any) => {
  'widget';
  const now = Date.now() / 60000;
  const W = (env && env.widthDp) || 160, H = (env && env.heightDp) || 70, L = props.look;
  const S = (L && L.s) || { now: 'Sada', today: 'Danas', rain: 'Padavine', rainFrom: 'Padavine od {0}', from: 'od {0}', range: '{0}° do {1}°', none: 'Nema prognoze', tap: 'Dodirni da je učitaš' };
  const hours = (props.hours || []).filter(h => now < h.m + 60), x = hours[0];
  const photo = !L || L.photo, light = !!L && !photo && (L.m === 'light' || (L.m === 'sys' && !!env && env.colorScheme === 'light') || (L.m === 'sun' && !!x && !x.n));
  const on = light ? '#121214' : '#FFFFFF', soft = light ? '#45474D' : '#E6E6E8', acc = L ? (light ? L.accL : L.acc) : '#E4F91C', back = (light ? '#FFFFFF' : '#0F0F10') + (L ? L.a : 'FF');
  const wet = hours.slice(0, 12).findIndex(h => h.r >= 50), tall = H >= 58, chars = x ? `${x.t}`.length : 1;
  // Veći widget dobija veća slova, a najuži samo sličicu i broj, jedno ispod drugog ako ima visine.
  const k = Math.max(0.78, Math.min(2.4, Math.min(W / 165, H / 64))), icon = Math.round(28 * k), num = Math.round((14 + chars * 17) * k), text = W - 24 - icon - num - 14, stack = text < 44 && H >= 84, line = Math.round(14 * Math.min(1.7, k));
  const note = !x ? '' : wet > 0 ? (text >= 90 ? S.rainFrom : S.from).replace('{0}', hours[wet].h) : wet === 0 ? `${S.rain} ${x.r}%` : S.range.replace('{0}', `${x.lo}`).replace('{1}', `${x.hi}`);
  return (
    <Box modifiers={photo ? [fillMaxSize(), cornerRadius(L ? L.r : 24), openURL('pregled://vreme')] : [fillMaxSize(), background(back), cornerRadius(L ? L.r : 24), openURL('pregled://vreme')]}>
      {photo ? <Image source={{ uri: x ? x.p : 'w_oblacno_noc' }} contentScale="crop" contentDescription={null} modifiers={[fillMaxSize()]} /> : null}
      <Column verticalArrangement="center" modifiers={photo ? [fillMaxSize(), background('#0F0F1059'), padding(12, 0, 12, 0)] : [fillMaxSize(), padding(12, 0, 12, 0)]}>
        {x && stack ? <Column>
          <Image source={{ uri: x.i }} tint={on} contentDescription={x.w} modifiers={[size(Math.min(56, Math.round(W * 0.34)), Math.min(56, Math.round(W * 0.34)))]} />
          <Text color={acc} maxLines={1} style={{ fontSize: Math.min(56, Math.round((W - 20) / (chars * 0.62 + 0.4))), fontWeight: 'bold' }}>{`${x.t}°`}</Text>
        </Column> : x ? <Row verticalAlignment="center">
          {W >= 88 ? <Image source={{ uri: x.i }} tint={on} contentDescription={x.w} modifiers={[size(icon, icon)]} /> : null}
          {W >= 88 ? <Spacer modifiers={[width(6)]} /> : null}
          <Text color={acc} maxLines={1} modifiers={[width(num)]} style={{ fontSize: Math.round(28 * k), fontWeight: 'bold' }}>{`${x.t}°`}</Text>
          {text >= 44 ? <Spacer modifiers={[width(4)]} /> : null}
          {text >= 44 ? <Column modifiers={[width(text)]}>
            <Text color={on} maxLines={1} style={{ fontSize: Math.max(11, Math.min(line, Math.floor(text / (x.w.length * 0.58)))), fontWeight: 'bold' }}>{x.w}</Text>
            {tall ? <Text color={soft} maxLines={1} style={{ fontSize: Math.max(11, Math.min(line - 2, Math.floor(text / (note.length * 0.54)))) }}>{note}</Text> : null}
          </Column> : null}
        </Row> : <Text color={on} maxLines={2} style={{ fontSize: W < 110 ? 11 : 14, fontWeight: 'bold' }}>{S.tap}</Text>}
      </Column>
    </Box>);
};
export default createWidget<WeatherWidgetProps>('VremeMini', VremeMini, { place: '', hours: [], days: [] });
