import { Box, Column, Image, Row, Spacer, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, fillMaxWidth, height, openURL, padding, size, width } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { WeatherWidgetProps } from './widgetWeather';

// Funkcija se izvršava odvojeno od aplikacije, zato su sve vrednosti unutar nje.
const VremeSati = (props: WeatherWidgetProps, env: any) => {
  'widget';
  const now = Date.now() / 60000;
  const W = (env && env.widthDp) || 300, H = (env && env.heightDp) || 130;
  const inner = W - 20, n = Math.max(2, Math.min(12, Math.floor(inner / 48))), col = Math.floor(inner / n);
  const list = (props.hours || []).filter(h => now < h.m + 60).slice(0, n);
  // Sasvim nizak widget ostaje na jednom redu: sada, ili samo sati ako je dovoljno širok.
  const x = list[0], tall = H >= 145, big = H >= 195, head = H >= 104, row = H >= 66;
  // Temperatura stoji više kad je toplije, pa se niz čita kao kriva.
  const temps = list.map(h => h.t), hi = Math.max(...temps), lo = Math.min(...temps);
  const used = big ? 172 : tall ? 142 : head ? 106 : 74, lift = Math.max(0, Math.min(big ? 90 : 56, H - used));
  const drop = (t: number) => (hi === lo ? 0 : Math.round(((hi - t) / Math.max(hi - lo, 3)) * lift));
  // Višak visine ide ravnomerno iznad i ispod sati.
  const rest = Math.max(0, H - used - drop(lo)), gap = (tall ? 6 : 2) + Math.floor(rest / 2);
  const L = props.look;
  const S = (L && L.s) || { now: 'Sada', today: 'Danas', rain: 'Padavine', rainFrom: 'Padavine od {0}', from: 'od {0}', range: '{0}° do {1}°', none: 'Nema prognoze', tap: 'Dodirni da je učitaš' };
  const photo = !L || L.photo, light = !!L && (L.m === 'light' || (L.m === 'sys' && !!env && env.colorScheme === 'light') || (L.m === 'sun' && !!x && !x.n));
  const on = light ? '#121214' : '#FFFFFF', soft = light ? '#595C63' : '#D8D8DA', acc = L ? (light ? L.accL : L.acc) : '#E4F91C', back = (light ? '#FFFFFF' : '#0F0F10') + (L ? L.a : 'FF'), round = L ? L.r : 24;
  const veil = !photo ? back : light ? '#FFFFFFCC' : '#0F0F10A6';
  return (
    <Box modifiers={[fillMaxSize(), cornerRadius(round), openURL('pregled://vreme')]}>
      {photo || !x ? <Image source={{ uri: x ? x.p : 'w_oblacno_noc' }} contentScale="crop" contentDescription={null} modifiers={[fillMaxSize()]} /> : null}
      {x ? <Column modifiers={[fillMaxSize(), background(veil), padding(10, 10, 10, 8)]}>
        {head || !row ? <Row verticalAlignment="center" modifiers={[fillMaxWidth(), padding(W < 180 ? 2 : 8, 0, W < 180 ? 2 : 8, 0)]}>
          <Text color={acc} maxLines={1} modifiers={[width(tall ? 62 : 50)]} style={{ fontSize: tall ? 34 : 26, fontWeight: 'bold' }}>{`${x.t}°`}</Text>
          <Column modifiers={[width(inner - (W < 180 ? 4 : 16) - (tall ? 62 : 50))]}>
            <Text color={on} maxLines={1} style={{ fontSize: 15, fontWeight: 'bold' }}>{W < 150 ? '' : tall || W < 230 ? x.w : `${x.w}, ${props.place}`}</Text>
            {tall ? <Text color={soft} maxLines={1} style={{ fontSize: 13 }}>{W < 230 ? S.range.replace('{0}', `${x.lo}`).replace('{1}', `${x.hi}`) : `${props.place}, ${S.range.replace('{0}', `${x.lo}`).replace('{1}', `${x.hi}`)}`}</Text> : null}
          </Column>
        </Row> : null}
        {row ? <Spacer modifiers={[height(head ? gap : Math.max(0, Math.floor(rest / 2)))]} /> : null}
        {row ? <Row modifiers={[fillMaxWidth()]}>
          {list.map((h, i) => (
            <Column key={h.m} horizontalAlignment="center" modifiers={[width(col)]}>
              <Text color={i ? soft : acc} maxLines={1} style={{ fontSize: big ? 14 : 12, fontWeight: i ? 'normal' : 'bold' }}>{i ? h.h : S.now}</Text>
              <Spacer modifiers={[height(2 + drop(h.t))]} />
              <Text color={i ? on : acc} maxLines={1} style={{ fontSize: big ? 19 : 15, fontWeight: 'bold' }}>{`${h.t}°`}</Text>
              <Image source={{ uri: h.i }} tint={i ? on : acc} contentDescription={h.w} modifiers={[size(big ? 30 : 22, big ? 30 : 22)]} />
              {tall ? <Text color={soft} maxLines={1} style={{ fontSize: big ? 13 : 11 }}>{h.r >= 20 ? `${h.r}%` : ''}</Text> : null}
            </Column>))}
        </Row> : null}
      </Column> : <Column verticalArrangement="bottom" modifiers={[fillMaxSize(), padding(18, 14, 18, 14)]}>
        <Text color="#E4F91C" maxLines={1} style={{ fontSize: W < 180 ? 15 : 22, fontWeight: 'bold' }}>{S.none}</Text>
        <Text color="#FFFFFF" maxLines={1} style={{ fontSize: 14 }}>{S.tap}</Text>
      </Column>}
    </Box>);
};
export default createWidget<WeatherWidgetProps>('VremeSati', VremeSati, { place: '', hours: [], days: [] });
