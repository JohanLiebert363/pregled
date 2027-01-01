// Svi alati na jednom mestu, po grupama.
import { Text, View } from 'react-native';
import type { UI } from './glyphs';
import { tr } from './i18n';
import { Icon } from './icons';
import { Page } from './Page';
import { Pressable } from './press';
import type { ProWin } from './screens/Agenda';
import { C, F, sheet } from './theme';
import { Heading, s } from './ui';

type Tool = [ProWin, string, keyof typeof UI, string, boolean?];
const GROUPS: [string, Tool[]][] = [
  ['Dan', [['danas', 'Moj dan', 'biljka', 'Krugovi, tri najvažnije i bašta'], ['raspored', 'Raspored#dan', 'raspored', 'Dan po satima, prevlačenjem'], ['energija', 'Energija', 'baterija', 'Lakši dan kad nemaš snage'], ['matrica', 'Matrica', 'matrica', 'Hitno, važno i ono što može da čeka'], ['slozi', 'Složi mi dan', 'sat', 'Obaveze u slobodno vreme', true], ['kraj', 'Završi dan', 'san', 'Šta ostaje za sutra'], ['sabloni', 'Šabloni', 'kopiraj', 'Spiskovi koje ponavljaš'], ['smene', 'Smene', 'smena', 'Obrazac, zamene i sati'], ['casovi', 'Raspored časova', 'skola', 'Škola i fakultet, A i B nedelja'], ['meni', 'Meni i recepti', 'lonac', 'Jela za nedelju i spisak'], ['poslednji', 'Poslednji put', 'vraceno', 'Filter, zubar, posteljina']]],
  ['Telo', [['spremnost', 'Spremnost', 'srce', 'Koliko si danas za napor'], ['trka', 'Trčanje', 'ruta', 'GPS put, tempo i kilometri'], ['trening', 'Trening', 'teg', 'Serije, mišići i rekordi'], ['hrana', 'Hrana', 'hrana', 'Kalorije, proteini i trener'], ['post', 'Post', 'pesak', 'Koliko sati bez jela'], ['voda', 'Voda', 'kap', 'Čaše za danas'], ['kofein', 'Kofein', 'solja', 'Koliko ga ostaje pred san'], ['lekovi', 'Vitamini i lekovi', 'pilula', 'Uzeto, i u koliko sati'], ['ciklus', 'Ciklus', 'ciklus', 'Kalendar, procena i simptomi'], ['brojaci', 'Brojači', 'zbir', 'Strane, proteini, šetnja']]],
  ['Napredak', [['ciljevi', 'Ciljevi', 'cilj', 'Zarada, štednja, težina'], ['dugovi', 'Ko kome duguje', 'dug', 'I deljenje računa'], ['niz', 'Niz i poeni', 'vatra', 'Dani zaredom i godina'], ['cilj', 'Cilj u plan', 'iskra', 'AI ga podeli na korake', true], ['izvestaj', 'Tvoja nedelja', 'kvaka', 'Šta je urađeno', true], ['pomeri', 'Po meri', 'podesi', 'Tri pitanja, pa predlog']]],
  ['Glava', [['fokus', 'Fokus', 'meta', 'Odbrojavanje za jednu stvar'], ['dnevnik', 'Dnevnik', 'knjiga', 'Kakav je bio dan'], ['kartice', 'Kartice', 'spil', 'Učenje reči i ispita'], ['igre', 'Igre za glavu', 'igra', 'Račun i pamćenje'], ['mapa', 'Mapa beleški', 'mreza', 'Kako su povezane', true], ['horoskop', 'Horoskop', 'zvezda', 'Tvoj znak i mesečeve mene']]],
];
export const AlatiSheet = ({ open, close, go, plus }: { open: boolean; close: () => void; go: (w: ProWin) => void; plus: boolean }) => (
  <Page open={open} close={close} title={tr('Alati')}>{GROUPS.map(([g, list]) => <View key={g}><Heading title={tr(g)} /><View style={x.grid}>{list.map(([k, l, i, t, pro]) => <Pressable key={k} onPress={() => go(k)} style={x.tool} accessibilityRole="button" accessibilityLabel={`${tr(l)}. ${tr(t)}`}><View style={x.top}><Icon name={i} size={24} color={C.accent} />{pro && !plus && <View style={x.tag}><Text style={x.tagText}>Pro</Text></View>}</View><Text style={x.name}>{tr(l)}</Text><Text style={s.sub} numberOfLines={2}>{tr(t)}</Text></Pressable>)}</View></View>)}</Page>);
const x = sheet(() => ({ grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 }, tool: { flexGrow: 1, flexBasis: '45%', minHeight: 116, borderRadius: 24, backgroundColor: C.raised, padding: 16 }, top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, minHeight: 24 }, name: { color: C.text, fontFamily: F.head, fontSize: 17 }, tag: { height: 22, borderRadius: 11, paddingHorizontal: 8, backgroundColor: C.lime, justifyContent: 'center' }, tagText: { color: C.ink, fontFamily: F.strong, fontSize: 12 } }));
