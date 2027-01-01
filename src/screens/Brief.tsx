import { Fragment, type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { Pressable } from '../press';
import { agendaLine, type Card as Feed, type Day, dayKey, greeting, hourAt, hhmm, iconKey, isNight, longDate, photoKey, type Row, type Task, weatherLine, word } from '../brief';
import { AiCard } from '../AiCard';
import type { News } from '../data';
import { Icon, WxIcon } from '../icons';
import { Count, Rise } from '../motion';
import { themedPhoto } from '../look';
import { Sky } from '../Sky';
import { PHOTOS } from '../photos';
import { C, F, Slot, sheet } from '../theme';
import { AddBar, Card, Chip, Heading, Item, Lime, s, Scrim, TaskActions } from '../ui';
import { Btn } from '../Page';
import { NewsRow } from './News';
import { tr } from '../i18n';
import { summaryId } from '../rezime';
import { arrange, type BlockId } from '../redosled';

const deg = (n: number) => `${n}°`;
const SLOTS: [Slot, string][] = [['jutro', 'Jutro'], ['dan', 'Dan'], ['vece', 'Veče']];
type Props = TaskActions & {
  name: string; place: string; slot: Slot; pick: (s: Slot) => void; now: Date; isToday: boolean; day?: Day; rows: Row[]; cards: Feed[];
  news: News[] | null; newsFailed: boolean; weatherFailed: boolean; stale?: number; reload: () => void; openNews: (n: News) => void;
  add: (t: string) => boolean; move: (t: Task[]) => void; /** Otvara Završi dan. */ wrap: () => void; settings: () => void; alarm?: () => void; /** Pročitaj pregled naglas, ili stani. */ listen: () => void; talking: boolean; mic?: () => void; photo: () => void; ring: (at: number) => void; go: (t: 'vreme' | 'obaveze' | 'vesti' | 'asistent' | 'datumi') => void; /** Prijava, iz kartice Uključi AI. */ account: () => void; act: (command: string) => Promise<string>; aiAuto: boolean; connect?: () => void; demo: boolean; motion: boolean; /** Ostale kartice, iz alata i spiskova. */ blocks: { id: BlockId; node: ReactNode }[]; /** Redosled koji je korisnik izabrao. */ order?: string[]; /** Upozorenja i put, iznad svega. */ first?: ReactNode;
};

export function Brief(p: Props) {
  const { day, slot, isToday } = p, t = p.now.getTime();
  // Za sutra prikazujemo podne, a za danas tekući sat.
  const h = day && (isToday ? hourAt(day, t) : day.hours.find(x => new Date(x.t).getHours() === 12) ?? day.hours[0]);
  const code = day && h ? (isToday ? h.code : day.code) : 3;
  const photo = PHOTOS[themedPhoto(day && h ? photoKey(code, day, h.t) : 'oblacno_noc', C.dark)], kind = day && h ? iconKey(code, C.dark && isNight(day, h.t)) : 'oblak';
  const name = p.name.trim();

  const card = (c: Feed) => {
    switch (c.id) {
      case 'sledece': return (
        <Rise key={c.id} style={x.next}><View style={x.nextIcon}><Icon name="sat" color={C.glow} size={24} /></View>
          <View style={{ flex: 1 }}><Text style={x.nextTitle}>{c.title}</Text><Text style={x.nextText}>{c.text}{c.row.sub ? `, ${c.row.sub}` : ''}</Text></View></Rise>);
      case 'ai': return p.demo ? null : <AiCard key={c.id} id={summaryId(p.now, slot)} evening={!isToday} auto={p.aiAuto} act={p.act} choose={p.account} />;
      case 'padavine': case 'promena': case 'vazduh': return (
        <Card key={c.id}><View style={x.line}><View style={x.dot}><WxIcon name={c.icon} color={C.ink} size={22} /></View>
          <View style={{ flex: 1 }}><Text style={s.title}>{c.title}</Text><Text style={s.text}>{c.text}</Text></View></View></Card>);
      case 'alarm': return (
        <Card key={c.id}><View style={x.line}><View style={x.dot}><Icon name="alarm" color={C.ink} size={22} /></View>
          <View style={{ flex: 1 }}><Text style={s.title}>{c.title}</Text><Text style={s.text}>{c.text}</Text></View><Lime label={tr('Navij')} onPress={() => p.ring(c.at)} /></View></Card>);
      case 'rezime': return (
        <Card key={c.id}><Text style={s.title}>{c.title}</Text><Text style={s.text}>{c.text}</Text>
          {c.left.length > 0 && <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 }}><Lime label={tr('Prebaci na sutra')} onPress={() => p.move(c.left)} /><Btn inset label={tr('Završi dan')} onPress={p.wrap} /></View>}</Card>);
      case 'obaveze': return (
        <View key={c.id}><Heading title={c.title} link={tr('Sve obaveze')} onLink={() => p.go('obaveze')} />
          <Card>{c.rows.map(r => <Item key={r.id} r={r} past={isToday && !!r.time && r.at < t} toggle={p.toggle} remove={p.remove} edit={p.edit} step={p.step} />)}
            {!c.rows.length && <Text style={s.note}>{tr('Još ništa nije upisano.')}</Text>}
            {p.connect && <Pressable onPress={p.connect} accessibilityRole="button"><Text style={s.warn}>{tr('Poveži kalendar telefona')}</Text></Pressable>}</Card></View>);
      case 'nedelja': return (
        <View key={c.id}><Heading title={tr('Narednih dana')} /><Card>{c.rows.map(r => <Item key={r.id} r={r} lead={r.day} toggle={p.toggle} remove={p.remove} edit={p.edit} step={p.step} />)}</Card></View>);
      case 'datum': return (
        <View key={c.id}><Heading title={tr('Važni datumi')} link={tr('Svi datumi')} onLink={() => p.go('datumi')} />
          <Card>{c.rows.map(r => <View key={r.id} style={x.special}><View style={{ flex: 1 }}><Text style={s.itemText}>{r.title}</Text><Text style={s.sub}>{r.text}</Text></View><Text style={x.when}>{r.when}</Text></View>)}</Card></View>);
      case 'vesti': return (
        <View key={c.id}><Heading title={tr('Vesti')} link={tr('Sve vesti')} onLink={() => p.go('vesti')} />
          {p.news?.slice(0, 3).map(n => <NewsRow key={n.link + n.title} n={n} open={p.openNews} />)}
          {!p.news && <Text style={s.note}>{p.newsFailed ? tr('Vesti nisu učitane. Povuci nadole da pokušaš ponovo.') : tr('Učitavam vesti.')}</Text>}</View>);
    }
  };

  return (
    <View style={x.page}>
      <Rise style={x.top}>
        <View style={x.avatar}>{name ? <Text style={x.initial}>{name[0].toUpperCase()}</Text> : <WxIcon name="sunce" color={C.ink} />}</View>
        <View style={{ flex: 1 }}><Text style={x.date} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>{longDate(p.now)}</Text><Text style={x.hello} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} accessibilityRole="header">{tr(greeting[slot])}{name ? `, ${name}` : ''}</Text></View>
        <Pressable onPress={p.listen} style={x.round} accessibilityRole="button" accessibilityLabel={p.talking ? tr('Zaustavi čitanje') : tr('Pročitaj mi pregled')}><Icon name={p.talking ? 'stani' : 'zvuk'} /></Pressable>
        {p.alarm && <Pressable onPress={p.alarm} style={x.round} accessibilityRole="button" accessibilityLabel={tr('Alarm')}><Icon name="alarm" /></Pressable>}
        <Pressable onPress={p.settings} style={x.round} accessibilityRole="button" accessibilityLabel={tr('Podešavanja')}><Icon name="podesi" /></Pressable>
      </Rise>
      <Rise><AddBar onAdd={p.add} mic={p.mic} photo={p.photo} /></Rise>
      <Rise style={x.chips} accessibilityRole="tablist">{SLOTS.map(([k, l]) => <Chip key={k} label={tr(l)} on={slot === k} onPress={() => p.pick(k)}
        icon={slot === k ? <WxIcon name={k === 'vece' ? 'mesec' : k === 'dan' ? 'oblak' : 'sunce'} size={18} color={C.ink} /> : undefined} />)}</Rise>

      <Heading title={isToday ? tr('Tvoj dan') : tr('Sutra te čeka')} link={tr('Cela prognoza')} onLink={() => p.go('vreme')} />
      <Rise><Pressable onPress={() => p.go('vreme')} style={x.hero} accessibilityRole="button">
        <Sky photo={photo} kind={kind} h={340} motion={p.motion} /><Scrim />
        <View style={x.heroTop}><Text style={x.place}>{p.place}</Text>
          {day && h && <View style={x.badge}><WxIcon name={iconKey(code, isNight(day, h.t))} size={20} color={C.photo} /><Text style={x.badgeText}>{word(code)}</Text></View>}</View>
        <View>
          {day && h && <Count style={x.temp} n={Math.round(isToday ? h.temp : day.max)} say={deg} />}
          <Text style={x.lead}>{day ? weatherLine(day, isToday ? t : 0, !isToday) : p.weatherFailed ? tr('Prognoza nije učitana.') : tr('Učitavam prognozu.')} {agendaLine(p.rows, slot, t)}</Text>
        </View>
      </Pressable></Rise>
      {p.demo && <Text style={s.note}>{tr('Ovo je proba sa izmišljenim podacima.')}</Text>}
      {p.weatherFailed && <Pressable onPress={p.reload} accessibilityRole="button"><Text style={s.warn}>{p.stale ? tr`Nema veze, prognoza je od ${hhmm(p.stale)}.` : tr('Proveri internet.')} {tr('Pokušaj ponovo')}</Text></Pressable>}
      {p.first}
      {arrange([...p.cards.map(c => ({ id: c.id as BlockId, node: card(c) })), ...p.blocks], p.order).map(b => <Fragment key={`${b.id}${p.cards.some(c => c.id === b.id) ? slot : ''}`}>{b.node}</Fragment>)}
    </View>);
}

const x = sheet(() => ({
  page: { paddingHorizontal: 18 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 18 },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.lime, alignItems: 'center', justifyContent: 'center' }, initial: { color: C.ink, fontFamily: F.head, fontSize: 21 },
  date: { color: C.soft, fontFamily: F.body, fontSize: 14 }, hello: { color: C.text, fontFamily: F.head, fontSize: 20 },
  round: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', gap: 8, marginTop: 14 },
  hero: { height: 340, borderRadius: 30, overflow: 'hidden', marginTop: 12, padding: 20, justifyContent: 'space-between', backgroundColor: C.raised },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, place: { color: C.photo, fontFamily: F.strong, fontSize: 16 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 38, borderRadius: 19, paddingHorizontal: 13, backgroundColor: 'rgba(12,12,13,0.6)' }, badgeText: { color: C.photo, fontFamily: F.strong, fontSize: 14 },
  temp: { color: C.glow, fontFamily: F.head, fontSize: 64, lineHeight: 70 }, lead: { color: C.photo, fontFamily: F.head, fontSize: 23, lineHeight: 29 },
  next: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: C.lime, borderRadius: 26, padding: 14, marginTop: 12 }, nextIcon: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  nextTitle: { color: C.ink, fontFamily: F.head, fontSize: 18 }, nextText: { color: C.ink, fontFamily: F.body, fontSize: 15 },
  special: { flexDirection: 'row', alignItems: 'center', minHeight: 56, gap: 12 }, when: { color: C.accent, fontFamily: F.head, fontSize: 16 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 14 }, dot: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.lime, alignItems: 'center', justifyContent: 'center' },
}));
