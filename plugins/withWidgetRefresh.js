// Tri stvari koje expo-widgets ne radi sam:
// 1. updatePeriodMillis je 0, pa se widget ne bi menjao. Tražimo iscrtavanje na 30 minuta (najkraći dozvoljeni razmak).
// 2. Slike za widgete moraju da budu u Android drawable folderu, a biraču widgeta treba sličica (previewImage).
// 3. Widget ne zna svoju veličinu, pa mu je dodajemo u okruženje (widthDp, heightDp).
const { withFinalizedMod } = require('expo/config-plugins');
const fs = require('fs'), path = require('path');
const must = (s, a, b, what) => { const o = s.replace(a, b); if (o === s) throw new Error(`withWidgetRefresh: nije pronađeno: ${what}`); return o; };

const SMALLEST = { obaveze_widget: [110, 40], voda_widget: [110, 40], datumi_widget: [110, 40], navike_widget: [110, 40], kupovina_widget: [110, 40], plata_widget: [110, 40], pregled_widget: [110, 40], vreme_sada: [40, 40], vreme_mini: [40, 40], vreme_sati: [110, 40], vreme_dani: [110, 40] };

module.exports = config => withFinalizedMod(config, ['android', async c => {
  const root = c.modRequest.projectRoot, res = path.join(c.modRequest.platformProjectRoot, 'app/src/main/res');
  const dst = path.join(res, 'drawable-nodpi'), src = path.join(root, 'assets/widget');
  fs.mkdirSync(dst, { recursive: true });
  for (const f of fs.readdirSync(src)) fs.copyFileSync(path.join(src, f), path.join(dst, f));

  for (const name of Object.keys(SMALLEST)) {
    const f = path.join(res, 'xml', `${name}_info.xml`);
    let xml = must(fs.readFileSync(f, 'utf8'), /updatePeriodMillis="\d+"/, 'updatePeriodMillis="1800000"', 'updatePeriodMillis');
    if (!xml.includes('previewImage')) xml = must(xml, 'android:resizeMode', `android:previewImage="@drawable/preview_${name}"\n  android:resizeMode`, 'resizeMode');
    // Bez ovoga widget ne može da bude manji od početne veličine. Izgled se prilagođava svakoj.
    if (!xml.includes('minResizeWidth')) xml = must(xml, 'android:resizeMode', `android:minResizeWidth="${SMALLEST[name][0]}dp"\n  android:minResizeHeight="${SMALLEST[name][1]}dp"\n  android:resizeMode`, 'resizeMode');
    fs.writeFileSync(f, xml);
  }

  const kt = path.join(path.dirname(require.resolve('expo-widgets/package.json', { paths: [root] })), 'android/src/main/java/expo/modules/widgets/ExpoWidgetsPeekWidget.kt');
  const code = fs.readFileSync(kt, 'utf8');
  if (!code.includes('widthDp')) fs.writeFileSync(kt, must(code, 'getWidgetEnvironment(appContext)',
    'getWidgetEnvironment(appContext) + mapOf("widthDp" to size.width.value.toDouble(), "heightDp" to size.height.value.toDouble())', 'getWidgetEnvironment'));
  return c;
}]);
