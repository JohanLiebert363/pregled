// expo-widgets postavlja updatePeriodMillis na 0, pa se widget sam ne bi menjao.
// Ovo traži od Androida novo iscrtavanje na 30 minuta (najkraći dozvoljeni razmak).
const { withFinalizedMod } = require('expo/config-plugins');
const fs = require('fs'), path = require('path');
module.exports = config => withFinalizedMod(config, ['android', async c => {
  const f = path.join(c.modRequest.platformProjectRoot, 'app/src/main/res/xml/pregled_widget_info.xml');
  const xml = fs.readFileSync(f, 'utf8'), out = xml.replace(/updatePeriodMillis="\d+"/, 'updatePeriodMillis="1800000"');
  if (!out.includes('updatePeriodMillis="1800000"')) throw new Error('withWidgetRefresh: updatePeriodMillis nije pronađen');
  fs.writeFileSync(f, out);
  return c;
}]);
