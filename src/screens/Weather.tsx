import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { advice, type Day, dayKey, hhmm, hourAt, iconKey, isNight, photoKey, shortDay, umbrella, type Weather, weatherLine, word } from '../brief';
import { Icon, WxIcon } from '../icons';
import { PHOTOS } from '../photos';
import { C, F } from '../theme';
import { Card, Heading, Lime, s, Scrim } from '../ui';

const COL = 58, CH = 74;
const noon = (d: Day) => d.hours.find(h => new Date(h.t).getHours() === 12) ?? d.hours[0];

export function WeatherScreen({ w, now, place, top, failed, reload, remind, has }: { w: Weather | null; now: Date; place: string; top: number; failed: boolean; reload: () => void; remind: (d: Day, r: { title: string; time: string }) => void; has: (d: Day, r: { title: string; time: string }) => boolean }) {
  const today = dayKey(now), t = now.getTime(), days = w?.days.filter(d => d.key >= today) ?? [];
  const [picked, setPicked] = useState<string | null>(null);
  const day = days.find(d => d.key === picked) ?? days[0];
  if (!day) return <View style={{ paddingTop: top, paddingHorizontal: 18 }}><Text style={x.name}>{place}</Text>
    <Text style={s.note}>{failed ? 'Prognoza nije učitana. Proveri internet.' : w ? 'Prognoza je zastarela.' : 'Učitavam prognozu.'}</Text>{(failed || w) && <Lime label="Pokušaj ponovo" onPress={reload} />}</View>;

  const live = day.key === today, h = live ? hourAt(day, t) : noon(day), code = live ? h.code : day.code;
  const hours = live ? days.flatMap(d => d.hours).filter(a => a.t + 3600e3 > t).slice(0, 24) : day.hours;
  const lo = Math.min(...hours.map(a => a.temp)), hi = Math.max(...hours.map(a => a.temp));
  const y = (v: number) => CH - 10 - ((v - lo) / Math.max(3, hi - lo)) * (CH - 22), cx = (i: number) => i * COL + COL / 2;
  const path = hours.map((a, i) => { if (!i) return `M${cx(0)} ${y(a.temp)}`; const m = cx(i) - COL / 2; return `C${m} ${y(hours[i - 1].temp)} ${m} ${y(a.temp)} ${cx(i)} ${y(a.temp)}`; }).join(' ');
  const night = (at: number) => { const d = days.find(q => at >= q.hours[0].t && at < q.hours[0].t + 864e5) ?? day; return isNight(d, at); };
  const rem = umbrella(day, live ? t : 0), tip = advice(day, live ? t : 0);
  const stats: [('vetar' | 'kap' | 'kisobran'), string, string][] = [
    ['kisobran', `${Math.round(live ? h.rain : day.rain)}%`, 'Padavine'],
    ...(h.wind != null ? [['vetar', `${Math.round(h.wind)} km/h`, 'Vetar'] as ['vetar', string, string]] : []),
    ...(h.hum != null ? [['kap', `${Math.round(h.hum)}%`, 'Vlažnost'] as ['kap', string, string]] : [])];

  return (
    <View>
      <View style={x.hero}><Image source={PHOTOS[photoKey(code, day, h.t)]} style={x.photo} resizeMode="cover" /><Scrim top={0.4} />
        <View style={{ height: top }} />
        <View style={x.heroRow}><View style={{ flex: 1 }}><Text style={x.word}>{live ? 'Sada' : shortDay(day.key)}, {word(code).toLowerCase()}</Text><Text style={x.name}>{place}</Text>
          <Text style={x.word}>{Math.round(day.min)}° do {Math.round(day.max)}°</Text></View>
          <Text style={x.temp}>{Math.round(live ? h.temp : day.max)}°</Text></View></View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: -58 }} contentContainerStyle={x.days}>
        {days.map(d => { const on = d.key === day.key; return (
          <Pressable key={d.key} onPress={() => setPicked(d.key)} style={[x.day, on && { borderColor: C.lime }]} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={`${shortDay(d.key)}, ${word(d.code)}, najviše ${Math.round(d.max)} stepeni`}>
            <Image source={PHOTOS[photoKey(d.code, d, noon(d).t)]} style={x.photo} resizeMode="cover" /><Scrim top={0.45} bottom={0.7} />
            <Text style={x.dayName}>{d.key === today ? 'Danas' : shortDay(d.key)}</Text><Text style={x.dayTemp}>{Math.round(d.max)}°</Text>
          </Pressable>); })}</ScrollView>

      <View style={{ paddingHorizontal: 18 }}>
        <View style={x.stats}>{stats.map(([i, v, l]) => (
          <View key={l} style={x.stat}><View style={x.dot}><Icon name={i} color={C.ink} size={18} /></View><View style={{ flexShrink: 1 }}><Text style={x.statV} numberOfLines={1}>{v}</Text><Text style={x.statL} numberOfLines={1}>{l}</Text></View></View>))}</View>

        <Heading title={live ? 'Narednih sati' : 'Po satima'} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12 }} style={{ marginTop: 10 }}>
        <View style={{ width: hours.length * COL }}>
          <View style={{ flexDirection: 'row' }}>{hours.map((a, i) => (
            <View key={a.t} style={x.hour}><Text style={[x.hourT, live && !i && { color: C.lime }]}>{live && !i ? 'Sada' : `${new Date(a.t).getHours()}h`}</Text><WxIcon name={iconKey(a.code, night(a.t))} size={24} /><Text style={x.hourV}>{Math.round(a.temp)}°</Text></View>))}</View>
          <Svg width={hours.length * COL} height={CH}><Path d={path} stroke={C.lime} strokeWidth={3} fill="none" strokeLinecap="round" /><Circle cx={cx(0)} cy={y(hours[0].temp)} r={6} fill={C.lime} stroke={C.ground} strokeWidth={3} /></Svg>
          <View style={{ flexDirection: 'row' }}>{hours.map(a => <View key={a.t} style={{ width: COL, alignItems: 'center' }}><Text style={x.rain}>{Math.round(a.rain)}%</Text></View>)}</View>
        </View></ScrollView>

      <View style={{ paddingHorizontal: 18 }}>
        <Heading title={live ? 'Za danas' : 'Za taj dan'} />
        <Card><Text style={s.title}>{weatherLine(day, live ? t : 0)}</Text><Text style={s.text}>{tip ? `${tip} ` : ''}Izlazak sunca je u {hhmm(day.sunrise)}, a zalazak u {hhmm(day.sunset)}.</Text></Card>
        {rem && <View style={{ marginTop: 14 }}>{has(day, rem) ? <Text style={s.note}>Podsetnik je zakazan za {rem.time}.</Text> : <Lime wide label={`Podseti me u ${rem.time}: ${rem.title.toLowerCase()}`} onPress={() => remind(day, rem)} />}</View>}
      </View>
    </View>);
}
const x = StyleSheet.create({
  hero: { height: 420, justifyContent: 'space-between', borderBottomLeftRadius: 34, borderBottomRightRadius: 34, overflow: 'hidden', backgroundColor: C.raised },
  photo: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' },
  heroRow: { flexDirection: 'row', alignItems: 'flex-end', padding: 20, paddingBottom: 74 }, name: { color: C.text, fontFamily: F.head, fontSize: 30, lineHeight: 36 }, word: { color: C.text, fontFamily: F.body, fontSize: 16 },
  temp: { color: C.lime, fontFamily: F.head, fontSize: 72, lineHeight: 78 },
  days: { gap: 10, paddingHorizontal: 18 }, day: { width: 92, height: 104, borderRadius: 22, overflow: 'hidden', justifyContent: 'space-between', padding: 11, borderWidth: 2, borderColor: 'transparent', backgroundColor: C.raised },
  dayName: { color: C.text, fontFamily: F.strong, fontSize: 14 }, dayTemp: { color: C.text, fontFamily: F.head, fontSize: 24 },
  stats: { flexDirection: 'row', gap: 8, marginTop: 16 }, stat: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.raised, borderRadius: 28, padding: 8 },
  dot: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.lime, alignItems: 'center', justifyContent: 'center' }, statV: { color: C.text, fontFamily: F.strong, fontSize: 14 }, statL: { color: C.soft, fontFamily: F.body, fontSize: 12 },
  hour: { width: COL, alignItems: 'center', gap: 5 }, hourT: { color: C.soft, fontFamily: F.body, fontSize: 13 }, hourV: { color: C.text, fontFamily: F.strong, fontSize: 16 }, rain: { color: C.soft, fontFamily: F.body, fontSize: 13 },
});
