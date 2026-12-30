import { useState } from 'react';
import { Linking, ScrollView, Text, View } from 'react-native';
import { Pressable } from '../press';
import Svg, { Circle, Path } from 'react-native-svg';
import { AiTip } from '../ai';
import { slotFor, hourLabel, advice, airWord, type Day, dayKey, hhmm, hourAt, iconKey, isNight, photoKey, shortDay, umbrella, uvWord, type Weather, weatherLine, word } from '../brief';
import { Icon, WxIcon } from '../icons';
import { Count, Fill, Reveal, Rise, Waiting } from '../motion';
import { themedPhoto } from '../look';
import { Sky } from '../Sky';
import { PHOTOS } from '../photos';
import { C, F, sheet } from '../theme';
import { Card, Chip, Heading, Lime, s, Photo, Scrim } from '../ui';
import { low, tr } from '../i18n';

/** Licenca traži da izvori pišu tamo gde se prognoza vidi. */
const SOURCES = [['MET Norway', 'https://www.met.no/en'], ['Open-Meteo', 'https://open-meteo.com/'], ['GeoNames', 'https://www.geonames.org/']] as const;
const COL = 58, CH = 74, deg = (n: number) => `${n}°`;
const noon = (d: Day) => d.hours.find(h => new Date(h.t).getHours() === 12) ?? d.hours[0];

export function WeatherScreen({ w, now, place, top, failed, reload, remind, has, cities, add, away, motion, aiAuto }: { motion: boolean; aiAuto: boolean; cities: { id: string; name: string; on: boolean; pick: () => void }[]; add: () => void; /** Prikazan je grad koji nije glavno mesto. */ away: boolean; w: Weather | null; now: Date; place: string; top: number; failed: boolean; reload: () => void; remind: (d: Day, r: { title: string; time: string }) => void; has: (d: Day, r: { title: string; time: string }) => boolean }) {
  const today = dayKey(now), t = now.getTime(), days = w?.days.filter(d => d.key >= today) ?? [];
  const [picked, setPicked] = useState<string | null>(null);
  const day = days.find(d => d.key === picked) ?? days[0];
  const bar = <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={x.cities} keyboardShouldPersistTaps="handled">
    {cities.map(c => <Chip key={c.id} label={c.name} on={c.on} onPress={() => { setPicked(null); c.pick(); }} />)}
    <Pressable onPress={add} style={x.plus} accessibilityRole="button" accessibilityLabel={tr('Uredi gradove')}><Icon name="plus" /></Pressable></ScrollView>;
  if (!day) return <View style={{ paddingTop: top }}>{bar}<View style={{ paddingHorizontal: 18, paddingTop: 20 }}><Text style={[x.name, { color: C.text }]}>{place}</Text>
    <Text style={s.note}>{failed ? tr('Prognoza nije učitana. Proveri internet.') : w ? tr('Prognoza je zastarela.') : tr('Učitavam prognozu.')}</Text>{!failed && !w && <Waiting rows={3} style={{ height: 96, borderRadius: 26, backgroundColor: C.raised, marginTop: 12 }} />}{(failed || w) && <Lime label={tr('Pokušaj ponovo')} onPress={reload} />}</View></View>;

  const live = day.key === today, h = live ? hourAt(day, t) : noon(day), code = live ? h.code : day.code;
  const hours = live ? days.flatMap(d => d.hours).filter(a => a.t + 3600e3 > t).slice(0, 24) : day.hours;
  const lo = Math.min(...hours.map(a => a.temp)), hi = Math.max(...hours.map(a => a.temp));
  const y = (v: number) => CH - 10 - ((v - lo) / Math.max(3, hi - lo)) * (CH - 22), cx = (i: number) => i * COL + COL / 2;
  const path = hours.map((a, i) => { if (!i) return `M${cx(0)} ${y(a.temp)}`; const m = cx(i) - COL / 2; return `C${m} ${y(hours[i - 1].temp)} ${m} ${y(a.temp)} ${cx(i)} ${y(a.temp)}`; }).join(' ');
  const night = (at: number) => { const d = days.find(q => at >= q.hours[0].t && at < q.hours[0].t + 864e5) ?? day; return isNight(d, at); };
  const rem = umbrella(day, live ? t : 0), tip = advice(day, live ? t : 0);
  const stats: [('vetar' | 'kap' | 'kisobran'), string, string][] = [
    ['kisobran', `${Math.round(live ? h.rain : day.rain)}%`, tr('Padavine')],
    ...(h.wind != null ? [['vetar', `${Math.round(h.wind)} km/h`, tr('Vetar')] as ['vetar', string, string]] : []),
    ...(h.hum != null ? [['kap', `${Math.round(h.hum)}%`, tr('Vlažnost')] as ['kap', string, string]] : [])];

  const cap = (v: string) => v[0].toUpperCase() + v.slice(1), aqi = h.aqi;
  const air: [string, string, string, number][] = [
    ...(aqi !== undefined ? [[tr('Kvalitet vazduha'), cap(airWord(aqi)), live ? tr`Evropski indeks ${Math.round(aqi)}` : tr`Evropski indeks ${Math.round(aqi)}, u podne`, aqi / 100] as [string, string, string, number]] : []),
    ...(day.uv !== undefined ? [[tr('UV zračenje'), cap(uvWord(day.uv)), tr`Najviše ${Math.round(day.uv)} tokom dana`, day.uv / 11] as [string, string, string, number]] : []),
    ...(day.pollen ? [[tr('Polen'), cap(tr(day.pollen.name)), tr`Do ${day.pollen.n} zrna po m³`, day.pollen.n / 100] as [string, string, string, number]] : [])];

  return (
    <View>
      <View style={x.hero}><Sky photo={PHOTOS[themedPhoto(photoKey(code, day, h.t), C.dark)]} kind={iconKey(code, C.dark && isNight(day, h.t))} h={420} motion={motion} /><Scrim top={0.4} />
        <View style={{ paddingTop: top }}>{bar}</View>
        <View style={x.heroRow}><View style={{ flex: 1 }}><Text style={x.word}>{live ? (away ? hhmm(t) : tr('Sada')) : shortDay(day.key)}, {low(word(code))}</Text><Text style={x.name}>{place}</Text>
          <Text style={x.word}>{tr`${Math.round(day.min)}° do ${Math.round(day.max)}°`}</Text></View>
          <Count style={x.temp} n={Math.round(live ? h.temp : day.max)} say={deg} /></View></View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: -58 }} contentContainerStyle={x.days}>
        {days.map((d, i) => { const on = d.key === day.key; return (
          <Rise key={d.key} x={46} y={0} off={i > 3}><Pressable onPress={() => setPicked(d.key)} style={[x.day, on && { borderColor: C.accent }]} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={tr`${shortDay(d.key)}, ${word(d.code)}, najviše ${Math.round(d.max)} stepeni`}>
            <Photo source={PHOTOS[themedPhoto(photoKey(d.code, d, noon(d).t), C.dark)]} /><Scrim top={0.45} bottom={0.7} />
            <Text style={x.dayName}>{d.key === today ? tr('Danas') : shortDay(d.key)}</Text><Text style={x.dayTemp}>{Math.round(d.max)}°</Text>
          </Pressable></Rise>); })}</ScrollView>

      <View style={{ paddingHorizontal: 18 }}>
        <View style={x.stats}>{stats.map(([i, v, l]) => (
          <Rise key={l} style={x.stat} again={day.key}><View style={x.dot}><Icon name={i} color={C.ink} size={18} /></View><View style={{ flexShrink: 1 }}><Text style={x.statV} numberOfLines={1}>{v}</Text><Text style={x.statL} numberOfLines={1}>{l}</Text></View></Rise>))}</View>

        <Heading title={live ? tr('Narednih sati') : tr('Po satima')} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12 }} style={{ marginTop: 10 }}>
        <Rise style={{ width: hours.length * COL }}>
          <View style={{ flexDirection: 'row' }}>{hours.map((a, i) => (
            <View key={a.t} style={x.hour}><Text style={[x.hourT, live && !i && { color: C.accent }]}>{live && !i ? tr('Sada') : hourLabel(a.t)}</Text><WxIcon name={iconKey(a.code, night(a.t))} size={24} /><Text style={x.hourV}>{Math.round(a.temp)}°</Text></View>))}</View>
          <Reveal w={hours.length * COL} again={day.key}><Svg width={hours.length * COL} height={CH}><Path d={path} stroke={C.accent} strokeWidth={3} fill="none" strokeLinecap="round" /><Circle cx={cx(0)} cy={y(hours[0].temp)} r={6} fill={C.accent} stroke={C.ground} strokeWidth={3} /></Svg></Reveal>
          <View style={{ flexDirection: 'row' }}>{hours.map(a => <View key={a.t} style={{ width: COL, alignItems: 'center' }}><Text style={x.rain}>{Math.round(a.rain)}%</Text></View>)}</View>
        </Rise></ScrollView>

      <View style={{ paddingHorizontal: 18 }}>
        {live && !away && <AiTip name="vreme" id={`${today} ${slotFor(now)} ${place}`} title={tr('Za tebe')} auto={aiAuto} ask="Kako da se obučem i kada da izađem danas, prema vremenu i mojim obavezama?" />}
        <Heading title={live ? tr('Za danas') : tr('Za taj dan')} />
        <Card again={day.key}><Text style={s.title}>{weatherLine(day, live ? t : 0)}</Text><Text style={s.text}>{tip ? `${tip} ` : ''}{tr`Izlazak sunca je u ${hhmm(day.sunrise)}, a zalazak u ${hhmm(day.sunset)}.`}</Text></Card>
        {air.length > 0 && <><Heading title={tr('Vazduh i sunce')} />
          <Card>{air.map(([label, v, note, share]) => (
            <View key={label} style={x.air} accessible accessibilityLabel={`${label}: ${v}. ${note}`}><View style={x.airRow}><Text style={s.itemText}>{label}</Text><Text style={x.airV}>{v}</Text></View>
              <View style={x.track}><Fill style={x.fill} part={Math.min(1, Math.max(0.03, share))} /></View><Text style={s.sub}>{note}</Text></View>))}</Card></>}
        {rem && !away && <View style={{ marginTop: 14 }}>{has(day, rem) ? <Text style={s.note}>{tr`Podsetnik je zakazan za ${rem.time}.`}</Text> : <Lime wide label={tr`Podseti me u ${rem.time}: ${low(rem.title)}`} onPress={() => remind(day, rem)} />}</View>}
        <Text style={[s.sub, { marginTop: 18 }]}>{tr('Podaci')}: {SOURCES.map(([name, url], i) => <Text key={name}>{i ? ', ' : ''}<Text style={x.link} accessibilityRole="link" onPress={() => { void Linking.openURL(url).catch(() => {}); }}>{name}</Text></Text>)} (CC BY 4.0)</Text>
      </View>
    </View>);
}
const x = sheet(() => ({
  link: { textDecorationLine: 'underline' },
  air: { paddingVertical: 8 }, airRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 }, airV: { color: C.accent, fontFamily: F.strong, fontSize: 17 },
  track: { height: 6, borderRadius: 3, backgroundColor: C.high, marginTop: 8, marginBottom: 4, overflow: 'hidden' }, fill: { height: 6, borderRadius: 3, backgroundColor: C.accent },
  cities: { gap: 8, paddingHorizontal: 18 }, plus: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' },
  hero: { height: 420, justifyContent: 'space-between', borderBottomLeftRadius: 34, borderBottomRightRadius: 34, overflow: 'hidden', backgroundColor: C.raised },
  heroRow: { flexDirection: 'row', alignItems: 'flex-end', padding: 20, paddingBottom: 74 }, name: { color: C.photo, fontFamily: F.head, fontSize: 30, lineHeight: 36 }, word: { color: C.photo, fontFamily: F.body, fontSize: 16 },
  temp: { color: C.glow, fontFamily: F.head, fontSize: 72, lineHeight: 78 },
  days: { gap: 10, paddingHorizontal: 18 }, day: { width: 92, height: 104, borderRadius: 22, overflow: 'hidden', justifyContent: 'space-between', padding: 11, borderWidth: 2, borderColor: 'transparent', backgroundColor: C.raised },
  dayName: { color: C.photo, fontFamily: F.strong, fontSize: 14 }, dayTemp: { color: C.photo, fontFamily: F.head, fontSize: 24 },
  stats: { flexDirection: 'row', gap: 8, marginTop: 16 }, stat: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.raised, borderRadius: 28, padding: 8 },
  dot: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.lime, alignItems: 'center', justifyContent: 'center' }, statV: { color: C.text, fontFamily: F.strong, fontSize: 14 }, statL: { color: C.soft, fontFamily: F.body, fontSize: 12 },
  hour: { width: COL, alignItems: 'center', gap: 5 }, hourT: { color: C.soft, fontFamily: F.body, fontSize: 13 }, hourV: { color: C.text, fontFamily: F.strong, fontSize: 16 }, rain: { color: C.soft, fontFamily: F.body, fontSize: 13 },
}));
