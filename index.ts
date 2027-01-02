import { registerRootComponent } from 'expo';

import './src/background';
// Praćenje trčanja, na Androidu i sa zaključanim ekranom.
import './src/gps';
import { AppRegistry, Platform } from 'react-native';
import App from './App';
import { watchCrashes } from './src/dojave';
import Panel from './src/Panel';
import { drain } from './src/poruke';

watchCrashes();
// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
// Prozor asistenta sa widgeta, na Androidu (plugins/withPanel.js).
AppRegistry.registerComponent('panel', () => Panel);
// Nove poruke iz obaveštenja, na Androidu (PorukeSlusalac.kt).
if (Platform.OS === 'android') AppRegistry.registerHeadlessTask('poruke', () => drain);
