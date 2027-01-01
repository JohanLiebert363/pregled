import type { PayWidget, ShopWidget } from './alatiWidget';
import type { HabitsWidget } from './navike';
import type { WidgetProps } from './widgetData';
import type { WeatherWidgetProps } from './widgetWeather';
/** Widgeti postoje samo na Androidu (vidi widget.android.ts). */
export const widgetSupported: boolean = false;
export function updateWidgets(_: WidgetProps, __: WeatherWidgetProps, ___: HabitsWidget) {}
export function updateToolWidgets(_: ShopWidget, __: PayWidget) {}
