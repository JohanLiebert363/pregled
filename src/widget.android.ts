import { isRunningInExpoGo } from 'expo';
import type { WidgetProps } from './widgetData';
import type { WeatherWidgetProps } from './widgetWeather';
export const widgetSupported: boolean = !isRunningInExpoGo();
const safely = (f: () => void) => { try { f(); } catch (e) { console.warn('Widget nije osvežen', e); } };
export function updateWidgets(brief: WidgetProps, weather: WeatherWidgetProps) {
  if (!widgetSupported) return;
  safely(() => (require('./PregledWidget') as typeof import('./PregledWidget')).default.updateSnapshot(brief));
  safely(() => (require('./RezimeDana') as typeof import('./RezimeDana')).default.updateSnapshot(brief));
  safely(() => (require('./VremeSada') as typeof import('./VremeSada')).default.updateSnapshot(weather));
  safely(() => (require('./VremeMini') as typeof import('./VremeMini')).default.updateSnapshot(weather));
  safely(() => (require('./VremeSati') as typeof import('./VremeSati')).default.updateSnapshot(weather));
  safely(() => (require('./VremeDani') as typeof import('./VremeDani')).default.updateSnapshot(weather));
}
