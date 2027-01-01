import { isRunningInExpoGo, requireOptionalNativeModule } from 'expo';
import type { WidgetProps } from './widgetData';
import type { DatesWidget, WaterWidget, PayWidget, ShopWidget, TodoWidget } from './alatiWidget';
import type { HabitsWidget } from './navike';
import type { WeatherWidgetProps } from './widgetWeather';
export const widgetSupported: boolean = !isRunningInExpoGo();
const safely = (f: () => void) => { try { f(); } catch (e) { console.warn('Widget nije osvežen', e); } };
export function updateWidgets(brief: WidgetProps, weather: WeatherWidgetProps) {
  if (!widgetSupported) return;
  safely(() => (require('./PregledWidget') as typeof import('./PregledWidget')).default.updateSnapshot(brief));
  safely(() => (require('./VremeSada') as typeof import('./VremeSada')).default.updateSnapshot(weather));
  safely(() => (require('./VremeMini') as typeof import('./VremeMini')).default.updateSnapshot(weather));
  safely(() => (require('./VremeSati') as typeof import('./VremeSati')).default.updateSnapshot(weather));
  safely(() => (require('./VremeDani') as typeof import('./VremeDani')).default.updateSnapshot(weather));
}
export function updateToolWidgets(shop: ShopWidget, pay: PayWidget, habits: HabitsWidget, todo: TodoWidget, water: WaterWidget, dates: DatesWidget) {
  if (!widgetSupported) return;
  safely(() => (require('./ObavezeWidget') as typeof import('./ObavezeWidget')).default.updateSnapshot(todo));
  safely(() => (require('./NavikeWidget') as typeof import('./NavikeWidget')).default.updateSnapshot(habits));
  safely(() => (require('./KupovinaWidget') as typeof import('./KupovinaWidget')).default.updateSnapshot(shop));
  safely(() => (require('./PlataWidget') as typeof import('./PlataWidget')).default.updateSnapshot(pay));
  safely(() => (require('./VodaWidget') as typeof import('./VodaWidget')).default.updateSnapshot(water));
  safely(() => (require('./DatumiWidget') as typeof import('./DatumiWidget')).default.updateSnapshot(dates));
}
const spot = requireOptionalNativeModule<{ widget(name: string): string | null }>('Precice');
/** Podaci widgeta onakvi kakvi su sada u telefonu, sa kvačicama koje je on dodao. */
export const widgetState = (name: 'NavikeWidget' | 'KupovinaWidget' | 'ObavezeWidget' | 'VodaWidget'): string | null => { try { return widgetSupported ? spot?.widget(name) ?? null : null; } catch { return null; } };
/** Dodir na widget dok je aplikacija u memoriji. */
export function onWidgetTap(f: () => void): () => void {
  if (!widgetSupported) return () => {};
  try { const sub = (require('expo-widgets') as typeof import('expo-widgets')).addUserInteractionListener(() => f()); return () => sub.remove(); } catch (e) { console.warn('Dodir na widget', e); return () => {}; }
}
