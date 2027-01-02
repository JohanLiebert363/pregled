// Podešavanja izgleda aplikacije i widgeta, sa malim prikazom widgeta.
import { useState } from 'react';
import { Image, ScrollView, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { isHex } from './color';
import { ColorPicker } from './ColorPicker';
import { Pressable } from './press';
import { Icon, WxIcon } from './icons';
import { accentOf, ACCENTS, type AccentId, isDark, LINKS, type LinkId, MODES, themedPhoto, widgetLook, type WidgetSettings } from './look';
import { lightSupported } from './light';
import { PHOTOS } from './photos';
import type { Settings } from './store';
import { C, F, sheet } from './theme';
import { Chip, Toggle } from './ui';
import { tr } from './i18n';

export function LookSettings({ value, set, widgets, short }: { value: Settings; set: (f: (s: Settings) => Settings) => void; widgets: boolean; /** Samo tema i boja, za stranicu za prijavu. */ short?: boolean }) {
  const { look, widget } = value;
  const setLook = (p: Partial<Settings['look']>) => set(s => ({ ...s, look: { ...s.look, ...p } })), setWidget = (p: Partial<WidgetSettings>) => set(s => ({ ...s, widget: { ...s.widget, ...p } }));
  const row = <T,>(items: [T, string][], on: T, pick: (v: T) => void) => <View style={x.chips} accessibilityRole="tablist">{items.map(([v, l]) => <Chip key={l} label={l} on={v === on} onPress={() => pick(v)} />)}</View>;
  const [open, setOpen] = useState<'app' | 'widget' | null>(null); // koji birač boje je otvoren
  const dots = (where: 'app' | 'widget', on: string, pick: (a: AccentId) => void, app?: () => void) => (
    <><View style={x.chips}>{app && <Chip label={tr('Kao aplikacija')} on={on === 'app'} onPress={app} />}
      {(Object.keys(ACCENTS) as (keyof typeof ACCENTS)[]).map(a => <Pressable key={a} onPress={() => { setOpen(null); pick(a); }} style={[x.dot, { backgroundColor: ACCENTS[a].fill }]} accessibilityRole="radio" accessibilityState={{ checked: on === a }} accessibilityLabel={tr(ACCENTS[a].name)}>{on === a && <Icon name="kvaka" color="#101102" />}</Pressable>)}
      <Pressable onPress={() => setOpen(open === where ? null : where)} style={[x.dot, x.own, isHex(on) && { borderColor: C.text }]} accessibilityRole="button" accessibilityState={{ expanded: open === where }} accessibilityLabel={tr('Sopstvena boja')}>
        <LinearGradient colors={['#FF5F6D', '#FFC371', '#7CE38B', '#5AB0FF', '#B388FF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={x.mix}>{isHex(on) && <View style={[x.mine, { backgroundColor: on }]} />}</LinearGradient></Pressable></View>
      {open === where && <ColorPicker value={isHex(on) ? on : accentOf(on === 'app' ? look.accent : on).fill} pick={c => pick(c as AccentId)} />}</>);
  const sw = (label: string, v: boolean, f: (v: boolean) => void) => <View style={x.between}><Text style={[x.text, { flexShrink: 1 }]}>{label}</Text><Toggle label={label} value={v} onChange={f} /></View>;
  const link = (l: LinkId) => { const on = widget.links.includes(l); setWidget({ links: on ? widget.links.filter(q => q !== l) : [...widget.links.slice(-2), l] }); };
  return (
    <>
      {!short && <Text style={[x.h, { marginTop: 32 }]}>{tr('Izgled')}</Text>}
      <Text style={x.label}>{tr('Tema')}</Text>
      {row(MODES.filter(([m]) => m !== 'svetlost' || lightSupported).map(([m, l]) => [m, tr(l)] as [typeof m, string]), look.mode, mode => setLook({ mode }))}
      {!short && <Text style={x.note}>{tr(MODES.find(([m]) => m === look.mode)?.[2] ?? '')}</Text>}
      <Text style={x.label}>{tr('Boja naglaska')}</Text>{dots('app', look.accent, accent => setLook({ accent }))}
      {!short && <><Text style={x.label}>{tr('Sjaj pri dnu')}</Text>{row<Settings['look']['glow']>([['plavi', tr('Plavo-ljubičast')], ['naglasak', tr('U boji naglaska')]], look.glow, glow => setLook({ glow }))}
      <View style={{ marginTop: 10 }}>{sw(tr('Pokretne pozadine i prelazi'), look.motion, motion => setLook({ motion }))}</View>
      <Text style={x.note}>{tr('Slika prati temu: dnevna uz svetlu, noćna uz tamnu. Isto važi za widgete i traku na zaključanom ekranu.')}</Text></>}

      {widgets && <><Text style={[x.h, { marginTop: 32 }]}>{tr('Izgled widgeta')}</Text>
        <Preview value={value} />
        <Text style={x.label}>{tr('Pozadina')}</Text>{row<boolean>([[true, tr('Fotografija')], [false, tr('Boja')]], widget.photo, photo => setWidget({ photo }))}
        {!widget.photo && <><Text style={x.label}>{tr('Providnost')}</Text>{row<number>([[100, tr('Puna')], [75, tr('Blaga')], [45, tr('Jaka')], [0, tr('Bez pozadine')]], widget.fill, fill => setWidget({ fill }))}</>}
        <Text style={x.label}>{tr('Tema widgeta')}</Text>{row<WidgetSettings['mode']>([['app', tr('Kao aplikacija')], ['tamna', tr('Tamna')], ['svetla', tr('Svetla')]], widget.mode, mode => setWidget({ mode }))}
        {look.mode === 'svetlost' && widget.mode === 'app' && <Text style={x.note}>{tr('Widget ne može da meri osvetljenje, pa se menja po dobu dana.')}</Text>}
        <Text style={x.label}>{tr('Boja naglaska widgeta')}</Text>{dots('widget', widget.accent, accent => setWidget({ accent }), () => { setOpen(null); setWidget({ accent: 'app' }); })}
        <Text style={x.label}>{tr('Uglovi')}</Text>{row<number>([[8, tr('Oštri')], [16, tr('Blagi')], [24, tr('Okrugli')]], widget.round, round => setWidget({ round }))}
        <Text style={x.label}>{tr('Dugmad na visokom widgetu Pregled, najviše tri')}</Text><View style={x.chips}>{(Object.keys(LINKS) as LinkId[]).map(l => <Chip key={l} label={tr(LINKS[l])} on={widget.links.includes(l)} onPress={() => link(l)} />)}</View>
        <Text style={x.note}>{tr('Dodavanje: zadrži prst na početnom ekranu, otvori Widgets i izaberi Pregled. Ima ih jedanaest, i spisak obaveza sa kvačicama, kupovina, koliko možeš da potrošiš do plate i Asistent, koji pitaš bez otvaranja aplikacije. Za drugu veličinu zadrži prst na widgetu i povuci ivicu: sadržaj se prilagođava. Izgled važi za sve.')}</Text></>}
    </>);
}

/** Kako izgledaju dva manja widgeta sa ovim podešavanjima. Pravi widget crta Android. */
function Preview({ value }: { value: Settings }) {
  const l = widgetLook(value), dark = value.widget.mode === 'app' ? (['tamna', 'svetla'].includes(value.look.mode) ? isDark(value.look.mode, { t: 0, room: null }) : C.dark) : value.widget.mode === 'tamna';
  const on = l.photo || dark ? '#FFFFFF' : '#121214', acc = l.photo || dark ? l.acc : l.accL, back = `${dark ? '#0F0F10' : '#FFFFFF'}${l.a}`, photo = PHOTOS[themedPhoto('oblacno_dan', dark)];
  const box = (w: number, children: React.ReactNode, h: number) => <View style={{ width: w, height: h, borderRadius: l.r, overflow: 'hidden', backgroundColor: l.photo ? '#000' : back, padding: 12, justifyContent: h > 90 ? 'space-between' : 'center' }}>
    {l.photo && <Image source={photo} style={{ position: 'absolute', top: 0, left: 0, width: w, height: h }} resizeMode="cover" />}{children}</View>;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={x.stage} contentContainerStyle={{ gap: 14, alignItems: 'center', padding: 16 }} accessibilityLabel={tr('Prikaz widgeta')}>
      {box(132, <><View style={{ alignItems: 'flex-end' }}><WxIcon name="oblak" color={on} /></View><View><Text style={{ color: acc, fontSize: 40, fontWeight: '700' }}>7°</Text><Text style={{ color: on, fontSize: 14, fontWeight: '700' }}>{tr('Oblačno')}</Text></View></>, 132)}
      {box(168, <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><WxIcon name="oblak" color={on} size={28} /><Text style={{ color: acc, fontSize: 28, fontWeight: '700' }}>7°</Text><View><Text style={{ color: on, fontSize: 13, fontWeight: '700' }}>{tr('Oblačno')}</Text><Text style={{ color: on, fontSize: 12 }}>{tr`${1}° do ${9}°`}</Text></View></View>, 66)}
    </ScrollView>);
}
const x = sheet(() => ({
  h: { fontFamily: F.head, fontSize: 20, color: C.text }, label: { fontFamily: F.strong, fontSize: 15, color: C.text, marginTop: 20, marginBottom: 10 }, text: { fontFamily: F.body, fontSize: 17, color: C.text },
  note: { fontFamily: F.body, fontSize: 15, color: C.soft, marginTop: 10, lineHeight: 21 }, chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 52, gap: 12 },
  own: { borderWidth: 2, borderColor: 'transparent', padding: 2 }, mix: { flex: 1, alignSelf: 'stretch', borderRadius: 20, alignItems: 'center', justifyContent: 'center' }, mine: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#FFFFFF' },
  dot: { width: 43, height: 43, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }, stage: { marginTop: 14, borderRadius: 26, backgroundColor: '#6C7C93', flexGrow: 0 },
}));
