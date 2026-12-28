import { isRunningInExpoGo } from 'expo';
import type { WidgetProps } from './widgetData';
export const widgetSupported: boolean = !isRunningInExpoGo();
export function updateWidget(props: WidgetProps) {
  if (!widgetSupported) return;
  try { (require('./PregledWidget') as typeof import('./PregledWidget')).default.updateSnapshot(props); }
  catch (e) { console.warn('Widget nije osvežen', e); }
}
