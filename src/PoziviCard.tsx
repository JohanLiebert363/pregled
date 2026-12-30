// Pozovi troje prijatelja i dobij popust na plan. Kartica u Planovima, vidi se samo kad popust postoji u Google Play-u.
import { Text, View } from 'react-native';
import { type Price } from './cene';
import { Icon } from './icons';
import { f } from './Page';
import { hasDiscount, type Invites } from './pozivi';
import { shareInvite } from './pozivnica';
import { C, F, sheet } from './theme';
import { toast } from './toast';
import { Lime } from './ui';
import { plural, tr } from './i18n';

/** Cena sa popustom, koliko traje i koliko se plaća posle toga. */
export const inviteText = (p: Price) => (!p.invite ? '' : p.year ? tr`Prva godina ${p.invite.text}, pa ${p.text} godišnje` : p.invite.times === 1 ? tr`Prvi mesec ${p.invite.text}, pa ${p.text} mesečno` : tr`${plural(p.invite.times, 'mesec', 'meseca', 'meseci')} po ${p.invite.text}, pa ${p.text} mesečno`);

export function PoziviCard({ off, invites, inside, paid, account }: { /** Najveći popust, u procentima. */ off: number; invites: Invites | null; inside: boolean; /** Već ima pretplatu. */ paid: boolean; account: () => void }) {
  if (inside && (!invites || invites.used)) return null;
  const won = hasDiscount(invites), n = invites?.done ?? 0, need = invites?.need ?? 3;
  return (
    <View style={x.card}>
      <Text style={x.name} accessibilityRole="header">{won ? tr`Osvojio si ${off}% popusta` : tr`Pozovi ${need} prijatelja, dobij ${off}% popusta`}</Text>
      {won ? <Text style={x.text}>{paid ? tr('Popust te čeka. Važi za novu pretplatu, kad ova istekne.') : tr('Cena sa popustom je ispod, uz plan. Važi jednom, za novu pretplatu.')}</Text> : <>
        <Text style={x.text}>{tr('Prijatelj se računa kad instalira Pregled preko tvog linka, napravi nalog i otvori ga i sutradan.')}</Text>
        {inside && <View style={x.dots} accessible accessibilityLabel={tr`${n} od ${need} prijatelja`}>{Array.from({ length: need }, (_, i) => <View key={i} style={[x.dot, i < n && { backgroundColor: C.lime }]}><Icon name={i < n ? 'kvaka' : 'nalog'} size={22} color={i < n ? C.ink : C.soft} /></View>)}<Text style={x.count}>{tr`${n} od ${need}`}</Text></View>}
        {!!invites?.waiting && <Text style={f.note}>{tr`Instalirali su, a čeka se da se vrate sutradan: ${invites.waiting}`}</Text>}
        <View style={f.row}>{inside && invites ? <Lime label={tr('Pošalji link')} onPress={() => { shareInvite(invites).catch(() => toast(tr('Deljenje nije otvoreno.'))); }} /> : <Lime label={tr('Prijavi se')} onPress={account} />}</View>
        <Text style={f.note}>{tr('Računaju se novi korisnici na Android telefonima, svaki na svom. Popust važi jednom, za novu pretplatu.')}</Text></>}
    </View>);
}
const x = sheet(() => ({
  card: { backgroundColor: C.raised, borderRadius: 26, padding: 18, marginTop: 14 }, name: { color: C.text, fontFamily: F.head, fontSize: 22, lineHeight: 28 },
  text: { color: C.soft, fontFamily: F.body, fontSize: 16, lineHeight: 22, marginTop: 4 },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16 }, dot: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.ground, alignItems: 'center', justifyContent: 'center' }, count: { color: C.text, fontFamily: F.strong, fontSize: 16, marginLeft: 4 },
}));
