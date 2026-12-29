import { Column, Row, Spacer, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, fillMaxWidth, height, openURL, padding, width } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { WidgetProps } from './widgetData';

// Dan rečima, bez ijedne slike. Funkcija se izvršava odvojeno od aplikacije, zato su sve vrednosti unutar nje.
const RezimeDana = (props: WidgetProps, env: any) => {
  'widget';
  const now = Date.now() / 60000;
  const W = (env && env.widthDp) || 320, H = (env && env.heightDp) || 150;
  const list = props.entries || [];
  let e = list[0];
  for (const x of list) if (x.min <= now) e = x;
  if (!e) e = { min: 0, slot: 'vece', hello: 'Pregled', lead: 'Dodirni da učitaš svoj dan.', rows: [] };
  const L = props.look, light = !!L && (L.m === 'light' || (L.m === 'sys' && !!env && env.colorScheme === 'light') || (L.m === 'sun' && !e.n));
  const on = light ? '#121214' : '#FFFFFF', soft = light ? '#595C63' : '#A6A6AB', acc = L ? (light ? L.accL : L.acc) : '#E4F91C', back = (light ? '#FFFFFF' : '#0F0F10') + (L ? L.a : 'FF'), round = L ? L.r : 24;
  const side = W < 200 ? 12 : 18, top = H < 80 ? 8 : 14, iw = W - side * 2, ih = H - top * 2;
  const wx = e.t === undefined ? '' : `${e.t}°${W >= 300 && e.w ? ` ${e.w}` : ''}`, headH = H >= 100 && (e.date || wx) ? 24 : 0, footH = e.sum && H >= 170 ? 24 : 0, room = ih - headH - footH;
  const lead = headH || !wx ? e.lead : `${e.t}° ${e.lead}`;
  // Slova su krupna koliko rečenica dozvoli, a obaveze dobijaju ono što ostane.
  const fits = (f: number) => Math.ceil(lead.length / Math.max(1, Math.floor(iw / (f * 0.54)))), want = e.rows.length && room >= 110 ? room - Math.min(e.rows.length, 2) * 26 - 8 : room;
  const sizes = W >= 280 ? [26, 22, 19, 17, 15, 13] : [19, 17, 15, 13], f = sizes.find(q => fits(q) * q * 1.22 <= want) || 13;
  const lines = Math.max(1, Math.min(fits(f), Math.floor(want / (f * 1.22)))), n = Math.max(0, Math.floor((room - lines * f * 1.22 - 8) / 26)), rows = e.rows.slice(0, n), rest = e.rows.length - rows.length;
  const right = wx ? Math.min(iw * 0.5, 12 + wx.length * 9) : 0;
  return (
    <Column modifiers={[fillMaxSize(), background(back), cornerRadius(round), padding(side, top, side, top), openURL('pregled://pregled')]}>
      {headH ? <Row verticalAlignment="center" modifiers={[fillMaxWidth(), height(headH)]}>
        <Text color={soft} maxLines={1} modifiers={[width(iw - right)]} style={{ fontSize: 14 }}>{e.date || e.hello}</Text>
        {right ? <Text color={acc} maxLines={1} modifiers={[width(right)]} style={{ fontSize: 15, fontWeight: 'bold', textAlign: 'end' }}>{wx}</Text> : null}
      </Row> : null}
      <Column verticalArrangement="center" modifiers={[fillMaxWidth(), height(room)]}>
        <Text color={on} maxLines={lines} style={{ fontSize: f, fontWeight: 'bold' }}>{lead}</Text>
        {rows.length ? <Spacer modifiers={[height(8)]} /> : null}
        {rows.map((r, i) => (
          <Row key={r.id} verticalAlignment="center" modifiers={[fillMaxWidth(), height(26)]}>
            <Text color={acc} maxLines={1} modifiers={[width(r.time ? 50 : 16)]} style={{ fontSize: 15, fontWeight: 'bold' }}>{r.time || '•'}</Text>
            <Text color={on} maxLines={1} modifiers={[width(iw - (r.time ? 50 : 16) - (rest && i === rows.length - 1 ? 32 : 0))]} style={{ fontSize: 15 }}>{r.title}</Text>
            {rest && i === rows.length - 1 ? <Text color={soft} maxLines={1} modifiers={[width(32)]} style={{ fontSize: 14, textAlign: 'end' }}>{`+${rest}`}</Text> : null}
          </Row>))}
      </Column>
      {footH ? <Column verticalArrangement="bottom" modifiers={[fillMaxWidth(), height(footH)]}><Text color={soft} maxLines={1} style={{ fontSize: 14 }}>{e.sum || ''}</Text></Column> : null}
    </Column>);
};
export default createWidget<WidgetProps>('RezimeDana', RezimeDana, { entries: [] });
