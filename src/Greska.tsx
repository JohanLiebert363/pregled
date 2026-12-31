// Umesto praznog ekrana ili gašenja, kad se neki deo aplikacije ne iscrta. Koristi samo ono što radi i kad ostalo ne radi.
import { reloadAppAsync } from 'expo';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { Component, type ReactNode, useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { backupSupported, saveBackup } from './backupFile';
import { note } from './dojave';
import { tr } from './i18n';
import { Btn, f } from './Page';
import { C } from './theme';
import { Lime } from './ui';

type Props = { children: ReactNode; /** Prozor sa widgeta može i da se zatvori. */ close?: () => void };
export class Greska extends Component<Props, { bad: boolean; tries: number }> {
  state = { bad: false, tries: 0 };
  static getDerivedStateFromError() { return { bad: true }; }
  componentDidCatch(e: unknown, info: { componentStack?: string | null }) { void note(e, 'ekran', info.componentStack); }
  /** Prvi put se samo ponovo iscrta. Ako padne opet, aplikacija kreće ispočetka. */
  again = () => { const { tries } = this.state; if (tries) reloadAppAsync('Greška').catch(() => this.setState({ bad: false })); else this.setState({ bad: false, tries: 1 }); };
  render() { return this.state.bad ? <Ekran again={this.again} close={this.props.close} /> : this.props.children; }
}
function Ekran({ again, close }: { again: () => void; close?: () => void }) {
  const [msg, setMsg] = useState('');
  useEffect(() => { SplashScreen.hideAsync().catch(() => {}); }, []); // greška ume da stigne i pre prvog ekrana
  const copy = () => { setMsg(''); saveBackup().then(ok => { if (ok) setMsg(tr('Kopija je sačuvana.')); }, () => setMsg(tr('Kopija nije sačuvana. Izaberi drugo mesto.'))); };
  return <SafeAreaView style={f.page}><StatusBar style={C.dark ? 'light' : 'dark'} /><ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}>
    <Text style={f.big} accessibilityRole="header">{tr('Nešto je puklo')}</Text>
    <Text style={f.text}>{tr('Ovaj ekran nije mogao da se prikaže. Obaveze i ostalo što si upisao su i dalje na telefonu.')}</Text>
    <View style={f.stack}><Lime wide label={tr('Pokušaj ponovo')} onPress={again} />{backupSupported && <Btn wide label={tr('Sačuvaj kopiju')} onPress={copy} />}{close && <Btn wide label={tr('Zatvori')} onPress={close} />}</View>
    {!!msg && <Text style={f.note} accessibilityLiveRegion="polite">{msg}</Text>}
  </ScrollView></SafeAreaView>;
}
