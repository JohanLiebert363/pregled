import type { PayWidget, ShopWidget } from './alatiWidget';
import type { HabitsWidget } from './navike';
import type { WidgetProps } from './widgetData';
import type { WeatherWidgetProps } from './widgetWeather';
/** Widgeti postoje samo na Androidu (vidi widget.android.ts). */
export const widgetSupported: boolean = false;
export function updateWidgets(_: WidgetProps, __: WeatherWidgetProps) {}
export function updateToolWidgets(_: ShopWidget, __: PayWidget, ___: HabitsWidget) {}
/** Podaci widgeta onakvi kakvi su sada u telefonu, sa kvačicama koje je on dodao. */
export const widgetState = (_: 'NavikeWidget' | 'KupovinaWidget'): string | null => null;
export const onWidgetTap = (_: () => void): (() => void) => () => {};
