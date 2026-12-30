// Kad Android ugasi aplikaciju u pozadini, dodir na widget pravi stari ekran ponovo, a novi link mu stiže pre nego što se JavaScript pokrene, pa React Native link odbaci.
// Zato se novi link upisuje u sam ekran: `Linking.getInitialURL()` čita odatle i nađe ga čim se aplikacija pokrene.
const { withMainActivity } = require('expo/config-plugins');
const { mergeContents } = require('@expo/config-plugins/build/utils/generateCode');

const code = `  override fun onNewIntent(intent: android.content.Intent) {
    setIntent(intent)
    super.onNewIntent(intent)
  }
`;
module.exports = config => withMainActivity(config, c => {
  if (c.modResults.language !== 'kt') throw new Error('withNewIntent: MainActivity više nije Kotlin');
  c.modResults.contents = mergeContents({ src: c.modResults.contents, newSrc: code, tag: 'pregled-novi-link', anchor: /class MainActivity : ReactActivity\(\) \{/, offset: 1, comment: '  //' }).contents;
  return c;
});
