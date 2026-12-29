// Rezime dana koji piše AI. Posle prve dozvole pravi se sam za svaki deo dana.
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { commandRule, mayShareDay, Said, useAi, useAiReady } from './ai';
import { PROVIDERS } from './etcode/core/providers/index';
import { updateSettings, useStore } from './etcode/state/store';
import { C } from './theme';
import { Card, Heading, Lime, s } from './ui';
import { inLanguage, tr } from './i18n';

const rules = () => `Pišeš kratak lični pregled dana za aplikaciju na telefonu. Piši ${inLanguage()} i obraćaj se sa „ti". Najviše tri rečenice, bez naslova, nabrajanja i emodžija. Počni od onoga što je najvažnije i poveži vreme sa obavezama kad to pomaže. Koristi samo podatke koje dobiješ i ništa ne izmišljaj.`;

export function AiCard({ id, evening, auto, choose, act }: { id: string; evening: boolean; auto: boolean; choose: () => void; act: (command: string) => Promise<string> }) {
  const loaded = useStore(v => v.loaded), provider = useStore(v => v.settings.provider), has = useStore(v => v.keys[v.settings.provider]), on = useAiReady();
  const ai = useAi('ai-rezime', id, on && auto, () => ({ system: `${rules()} ${commandRule()}`, text: evening ? 'Napiši mi pregled za sutra.' : 'Napiši mi pregled za danas, od ovog trenutka.' }));
  const [ask, setAsk] = useState(false);
  useEffect(() => { setAsk(false); }, [id]);
  if (!loaded || !ai.ready) return null;
  const who = provider === 'ollama' ? tr('svom računaru') : tr`AI-ju (${PROVIDERS[provider].label})`;
  const press = () => { if (!has) return choose(); if (ask) updateSettings({ day: true }); else if (!mayShareDay()) return setAsk(true); setAsk(false); void ai.run(); };
  return (
    <View><Heading title={tr('Rezime uz AI')} link={ai.text && !ai.busy ? tr('Osveži') : undefined} onLink={press} />
      <Card>
        {!!ai.text && <Said text={ai.text} act={act} />}
        {!ai.text && !ask && !ai.busy && <Text style={s.text}>{has ? tr('AI ti u par rečenica kaže šta je važno.') : tr('Uključi lični AI, pa ti ovde sažme dan. Ne treba ti ključ.')}</Text>}
        {ask && <Text style={s.text}>{tr`Vreme, kalendar i obaveze za danas i sutra idu ${who}, uz rezime, predloge i razgovore. Isključuješ to u kartici Asistent, pod Tvoj AI.`}</Text>}
        {!!ai.error && <Text style={s.warn}>{tr`AI nije odgovorio. ${ai.error}`}</Text>}
        {ai.busy ? <ActivityIndicator color={C.accent} style={{ marginTop: 14, alignSelf: 'flex-start' }} accessibilityLabel={tr('AI piše')} />
          : !ai.text && <View style={{ flexDirection: 'row', marginTop: 12 }}><Lime label={!has ? tr('Uključi AI') : ask ? tr('Dozvoli i sažmi') : evening ? tr('Sažmi mi sutra') : tr('Sažmi mi dan')} onPress={press} /></View>}
      </Card></View>);
}
