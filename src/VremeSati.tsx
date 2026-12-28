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
  const x = list[0], tall = H >= 145, big = H >= 195;
  // Temperatura stoji više kad je toplije, pa se niz čita kao kriva.
  const temps = list.map(h => h.t), hi = Math.max(...temps), lo = Math.min(...temps);
  const used = big ? 172 : tall ? 142 : 106, lift = Math.max(0, Math.min(56, H - used));
  const drop = (t: number) => (hi === lo ? 0 : Math.round(((hi - t) / Math.max(hi - lo, 3)) * lift));
  // Višak visine ide ravnomerno iznad i ispod sati.
  const rest = Math.max(0, H - used - drop(lo)), gap = (tall ? 6 : 2) + Math.floor(rest / 2);
  const L = props.look; const photo = !L || L.photo, light = !!L && (L.m === 'light' || (L.m === 'sys' && !!env && env.colorScheme === 'light') || (L.m === 'sun' && !!x && !x.n));
  const on = light ? '#121214' : '#FFFFFF', soft = light ? '#595C63' : '#D8D8DA', acc = L ? (light ? L.accL : L.acc) : '#E4F91C', back = (light ? '#FFFFFF' : '#0F0F10') + (L ? L.a : 'FF'), round = L ? L.r : 24;
  const veil = !photo ? back : light ? '#FFFFFFCC' : '#0F0F10A6';
  return (
    <Box modifiers={[fillMaxSize(), cornerRadius(round), openURL('pregled://vreme')]}>
      {photo || !x ? <Image source={{ uri: x ? x.p : 'w_oblacno_noc' }} contentScale="crop" contentDescription={null} modifiers={[fillMaxSize()]} /> : null}
      {x ? <Column modifiers={[fillMaxSize(), background(veil), padding(10, 10, 10, 8)]}>
        <Row verticalAlignment="center" modifiers={[fillMaxWidth(), padding(8, 0, 8, 0)]}>
          <Text color={acc} maxLines={1} modifiers={[width(tall ? 62 : 50)]} style={{ fontSize: tall ? 34 : 26, fontWeight: 'bold' }}>{`${x.t}°`}</Text>
          <Column modifiers={[width(inner - 16 - (tall ? 62 : 50))]}>
            <Text color={on} maxLines={1} style={{ fontSize: 15, fontWeight: 'bold' }}>{tall ? x.w : `${x.w}, ${props.place}`}</Text>
            {tall ? <Text color={soft} maxLines={1} style={{ fontSize: 13 }}>{`${props.place}, ${x.lo}° do ${x.hi}°`}</Text> : null}
          </Column>
        </Row>
        <Spacer modifiers={[height(gap)]} />
        <Row modifiers={[fillMaxWidth()]}>
          {list.map((h, i) => (
            <Column key={h.m} horizontalAlignment="center" modifiers={[width(col)]}>
              <Text color={i ? soft : acc} maxLines={1} style={{ fontSize: big ? 14 : 12, fontWeight: i ? 'normal' : 'bold' }}>{i ? h.h : 'Sada'}</Text>
              <Spacer modifiers={[height(2 + drop(h.t))]} />
              <Text color={i ? on : acc} maxLines={1} style={{ fontSize: big ? 19 : 15, fontWeight: 'bold' }}>{`${h.t}°`}</Text>
              <Image source={{ uri: h.i }} tint={i ? on : acc} contentDescription={h.w} modifiers={[size(big ? 30 : 22, big ? 30 : 22)]} />
              {tall ? <Text color={soft} maxLines={1} style={{ fontSize: big ? 13 : 11 }}>{h.r >= 20 ? `${h.r}%` : ''}</Text> : null}
            </Column>))}
        </Row>
      </Column> : <Column verticalArrangement="bottom" modifiers={[fillMaxSize(), padding(18, 14, 18, 14)]}>
        <Text color="#E4F91C" maxLines={1} style={{ fontSize: 22, fontWeight: 'bold' }}>Nema prognoze</Text>
        <Text color="#FFFFFF" maxLines={1} style={{ fontSize: 14 }}>Dodirni da je učitaš</Text>
      </Column>}
    </Box>);
};
export default createWidget<WeatherWidgetProps>('VremeSati', VremeSati, { place: '', hours: [], days: [] });
