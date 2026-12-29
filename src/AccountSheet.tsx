// Prijava, novi nalog, provera u dva koraka i brisanje naloga.
import * as Clipboard from 'expo-clipboard';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Text, TextInput, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { checkCode, deleteAccount, type Enroll, explain, finishFactor, forgot, newPassword, removeFactor, signIn, signInWith, signOut, signUp, startFactor, useAccount } from './account';
import { LookSettings } from './LookSettings';
import { Btn, f, Page } from './Page';
import { PLAN_NAME } from './planovi';
import { Pressable } from './press';
import { type Settings, withLang } from './store';
import { C } from './theme';
import { Chip, Lime } from './ui';
import { LANGS, tr } from './i18n';

const MIN = 8;
type Props = { open: boolean; close: () => void; plans: () => void; privacy: () => void; /** Poruka sa linka iz mejla. */ note: string; /** Prvo otvaranje aplikacije. */ first: boolean; value: Settings; set: (f: (s: Settings) => Settings) => void };
export function AccountSheet({ open, close, plans, privacy, note, first, value, set }: Props) {
  const me = useAccount();
  const [fresh, setFresh] = useState(false), [email, setEmail] = useState(''), [pass, setPass] = useState(''), [code, setCode] = useState('');
  const [busy, setBusy] = useState(false), [bad, setBad] = useState(''), [good, setGood] = useState('');
  const [factor, setFactor] = useState<Enroll | null>(null), [sure, setSure] = useState<'nalog' | 'kod' | null>(null);
  useEffect(() => { if (!open) { setPass(''); setCode(''); setBad(''); setGood(''); setFactor(null); setSure(null); } }, [open]);
  useEffect(() => { setCode(''); setPass(''); setSure(null); }, [me.stage]);
  const run = async (job: () => Promise<string | void>) => {
    if (busy) return;
    setBusy(true); setBad(''); setGood('');
    try { setGood((await job()) ?? ''); } catch (e) { setBad(explain(e)); }
    setBusy(false);
  };
  const mail = /^\S+@\S+\.\S+$/.test(email.trim());
  const enter = () => {
    if (!mail) return setBad(tr('Proveri mejl adresu.'));
    if (fresh && pass.length < MIN) return setBad(tr`Lozinka treba da ima bar ${MIN} znakova.`);
    if (!pass) return setBad(tr('Upiši lozinku.'));
    void run(async () => { if (!fresh) return signIn(email, pass); if (!(await signUp(email, pass))) { setFresh(false); return tr('Poslali smo ti mejl. Otvori link iz njega na ovom telefonu, pa se prijavi. Ako već imaš nalog, samo se prijavi.'); } });
  };
  const codeBox = (go: () => void, label: string) => <>
    <Text style={f.label}>{tr('Kod od 6 cifara')}</Text>
    <TextInput style={[f.input, { letterSpacing: 6 }]} value={code} onChangeText={v => setCode(v.replace(/\D/g, '').slice(0, 6))} onSubmitEditing={() => code.length === 6 && go()} keyboardType="number-pad" autoComplete="one-time-code" accessibilityLabel={tr('Kod od 6 cifara')} />
    <View style={f.row}><Lime wide label={label} onPress={() => { if (code.length === 6) go(); else setBad(tr('Upiši svih 6 cifara.')); }} /></View></>;
  const password = (label: string, done: () => void) => <><Text style={f.label}>{label}</Text>
    <TextInput style={f.input} value={pass} onChangeText={setPass} secureTextEntry autoCapitalize="none" autoComplete={fresh || me.stage === 'lozinka' ? 'new-password' : 'current-password'} onSubmitEditing={done} accessibilityLabel={label} /></>;
  const out = <Pressable style={f.link} accessibilityRole="button" onPress={() => run(signOut)}><Text style={f.btnText}>{tr('Odjavi se')}</Text></Pressable>;
  const messages = <>{busy && <ActivityIndicator color={C.accent} style={{ marginTop: 16, alignSelf: 'flex-start' }} />}{!!(bad || note) && <Text style={f.bad} accessibilityLiveRegion="polite">{bad || note}</Text>}{!!good && <Text style={f.note} accessibilityLiveRegion="polite">{good}</Text>}</>;

  return (
    <Page open={open} close={close} title={me.stage === 'odjavljen' ? (fresh ? tr('Novi nalog') : tr('Prijava')) : me.stage === 'kod' ? tr('Još jedan korak') : me.stage === 'lozinka' ? tr('Nova lozinka') : tr('Nalog')}>
      {me.stage === 'odjavljen' && <>
        <Text style={f.text}>{tr('Uz nalog dobijaš Pregled AI, bez ikakvog ključa, i beleške koje su samo tvoje. Obaveze, datumi i razgovori ostaju na ovom telefonu.')}</Text>
        <View style={f.row} accessibilityRole="tablist"><Chip label={tr('Imam nalog')} on={!fresh} onPress={() => { setFresh(false); setBad(''); }} /><Chip label={tr('Nemam nalog')} on={fresh} onPress={() => { setFresh(true); setBad(''); }} /></View>
        <View style={f.row}><Btn label={tr('Nastavi uz Google')} onPress={() => run(() => signInWith('google'))} /><Btn label={tr('Nastavi uz Apple')} onPress={() => run(() => signInWith('apple'))} /></View>
        <Text style={f.label}>{tr('Mejl')}</Text>
        <TextInput style={f.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" accessibilityLabel={tr('Mejl')} />
        {password(tr('Lozinka'), enter)}
        <View style={f.row}><Lime wide label={fresh ? tr('Napravi nalog') : tr('Prijavi se')} onPress={enter} /></View>
        {messages}
        {fresh && <Text style={f.note}>{tr('Nalog je za starije od 18 godina. Ako ga napraviš, prihvataš politiku privatnosti.')}</Text>}
        {!fresh && <Pressable style={f.link} accessibilityRole="button" onPress={() => { if (!mail) return setBad(tr('Prvo upiši mejl.')); void run(async () => { await forgot(email); return tr('Ako nalog postoji, stići će ti mejl sa linkom za novu lozinku.'); }); }}><Text style={f.btnText}>{tr('Zaboravljena lozinka')}</Text></Pressable>}
        {first && <Pressable style={f.link} accessibilityRole="button" onPress={close}><Text style={f.btnText}>{tr('Nastavi bez naloga')}</Text></Pressable>}

        <Text style={f.h}>{tr('Jezik i izgled')}</Text>
        <Text style={f.label}>{tr('Jezik')}</Text><View style={[f.row, { marginTop: 0 }]} accessibilityRole="tablist">{LANGS.map(([k, name]) => <Chip key={k} label={name} on={value.lang === k} onPress={() => set(v => ({ ...v, ...withLang(v, k) }))} />)}</View>
        <LookSettings value={value} set={set} widgets={false} short />
        <Pressable style={[f.link, { marginTop: 20 }]} accessibilityRole="button" onPress={privacy}><Text style={f.btnText}>{tr('Politika privatnosti')}</Text></Pressable>
      </>}

      {me.stage === 'kod' && <>
        <Text style={f.text}>{tr`Upiši kod za ${me.email} iz aplikacije za kodove.`}</Text>
        {codeBox(() => { void run(() => checkCode(code)); }, tr('Potvrdi'))}{messages}{out}</>}

      {me.stage === 'lozinka' && <>
        {password(tr('Nova lozinka'), () => {})}
        <View style={f.row}><Lime wide label={tr('Sačuvaj lozinku')} onPress={() => { if (pass.length < MIN) return setBad(tr`Lozinka treba da ima bar ${MIN} znakova.`); void run(async () => { await newPassword(pass); return tr('Lozinka je promenjena.'); }); }} /></View>{messages}{out}</>}

      {me.stage === 'prijavljen' && <>
        <Text style={f.text}>{me.email}</Text>
        <View style={f.between}><Text style={f.text}>{tr`Plan ${PLAN_NAME[me.plan]}`}</Text><Btn label={tr('Planovi')} onPress={plans} /></View>

        <Text style={f.h}>{tr('Prijava u dva koraka')}</Text>
        {me.factor ? <>
          <Text style={f.note}>{tr('Uključena je. Posle lozinke upisuješ i kod iz aplikacije za kodove.')}</Text>
          {sure === 'kod' ? <View style={f.row}><Pressable style={f.btn} accessibilityRole="button" onPress={() => run(async () => { await removeFactor(); return tr('Prijava u dva koraka je isključena.'); })}><Text style={[f.btnText, { color: C.red }]}>{tr('Da, isključi')}</Text></Pressable><Pressable style={f.btn} accessibilityRole="button" onPress={() => setSure(null)}><Text style={f.btnText}>{tr('Odustani')}</Text></Pressable></View>
            : <Pressable style={f.link} accessibilityRole="button" onPress={() => setSure('kod')}><Text style={f.btnText}>{tr('Isključi')}</Text></Pressable>}</>
          : factor ? <>
            <Text style={f.note}>{tr('1. Otvori aplikaciju za kodove, na primer Google Authenticator, i dodaj Pregled. 2. Upiši kod koji pokaže.')}</Text>
            <View style={f.row}><Lime label={tr('Dodaj u aplikaciju za kodove')} onPress={() => { Linking.openURL(factor.uri).catch(() => setBad(tr('Nema aplikacije za kodove. Instaliraj je, ili prepiši ključ.'))); }} />
              <Pressable style={f.btn} accessibilityRole="button" onPress={() => { Clipboard.setStringAsync(factor.secret).then(() => setGood(tr('Ključ je kopiran.'))).catch(() => {}); }}><Text style={f.btnText}>{tr('Kopiraj ključ')}</Text></Pressable></View>
            <Text style={f.note} selectable>{factor.secret.replace(/(.{4})/g, '$1 ').trim()}</Text>
            <Text style={f.note}>{tr('Ili skeniraj ovaj kod drugim telefonom:')}</Text>
            <View style={{ backgroundColor: '#FFFFFF', borderRadius: 24, padding: 8, marginTop: 10, alignSelf: 'flex-start' }}><SvgXml xml={factor.qr} width={190} height={190} /></View>
            {codeBox(() => { void run(async () => { await finishFactor(factor.id, code); setFactor(null); return tr('Prijava u dva koraka je uključena.'); }); }, tr('Uključi'))}
            {messages}
            <Text style={f.note}>{tr('Sačuvaj ključ na sigurnom mestu. Ako izgubiš telefon, bez njega ne možeš da se prijaviš.')}</Text></>
            : <><Text style={f.note}>{tr('Pored lozinke traži i kod sa tvog telefona, pa ukradena lozinka nije dovoljna.')}</Text>
              <View style={f.row}><Lime label={tr('Uključi prijavu u dva koraka')} onPress={() => run(async () => { setFactor(await startFactor()); })} /></View></>}
        {!factor && messages}

        <Text style={f.h}>{tr('Odjava i brisanje')}</Text>{out}
        {sure === 'nalog' ? <><Text style={f.note}>{tr('Nalog, beleške o tebi, klijenti i plan se brišu zauvek. Obaveze i datumi na telefonu ostaju.')}</Text><View style={f.row}>
          <Pressable style={f.btn} accessibilityRole="button" onPress={() => run(async () => { await deleteAccount(); return tr('Nalog je obrisan.'); })}><Text style={[f.btnText, { color: C.red }]}>{tr('Obriši zauvek')}</Text></Pressable>
          <Pressable style={f.btn} accessibilityRole="button" onPress={() => setSure(null)}><Text style={f.btnText}>{tr('Odustani')}</Text></Pressable></View></>
          : <Pressable style={f.link} accessibilityRole="button" onPress={() => setSure('nalog')}><Text style={[f.btnText, { color: C.red }]}>{tr('Obriši nalog')}</Text></Pressable>}
      </>}
    </Page>);
}
