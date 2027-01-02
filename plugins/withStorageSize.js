// AsyncStorage na Androidu podrazumevano staje na 6 MB, a posle toga nijedan upis ne uspe. Spiskovi, razgovor i mejlovi zajedno mogu da ih pređu.
const { withGradleProperties } = require('expo/config-plugins');
const KEY = 'AsyncStorage_db_size_in_MB';
module.exports = config => withGradleProperties(config, c => {
  c.modResults = [...c.modResults.filter(p => !(p.type === 'property' && p.key === KEY)), { type: 'property', key: KEY, value: '50' }];
  return c;
});
