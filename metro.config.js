// Fajl se učitava tek kad zatreba. Tako otvaranje ne čeka Etcode, prijavu, podešavanja i ostalo što se ne vidi odmah.
const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname), base = config.transformer.getTransformOptions;
config.transformer.getTransformOptions = async (...args) => {
  const o = await base?.(...args);
  return { ...o, transform: { ...o?.transform, inlineRequires: true } };
};
module.exports = config;
