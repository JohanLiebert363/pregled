import { registerRootComponent } from 'expo';

import './src/background';
import { AppRegistry } from 'react-native';
import App from './App';
import Panel from './src/Panel';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
// Prozor asistenta sa widgeta, na Androidu (plugins/withPanel.js).
AppRegistry.registerComponent('panel', () => Panel);
