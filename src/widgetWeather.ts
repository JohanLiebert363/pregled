// Zajednički podaci za tri widgeta sa vremenom. Svaki widget sam bira tekući sat.
import { type Day, dayKey, iconKey, isNight, photoKey, shortDay, type Weather, word } from './brief.ts';
import { lookPhoto, type WidgetLook } from './look.ts';
export type WxHour = { m: number; h: string; t: number; hi: number; lo: number; w: string; i: string; p: string; r: number; d: number; /** 1 kad je noć. */ n?: number };
export type WxDay = { n: string; hi: number; lo: number; i: string; r: number };
export type WeatherWidgetProps = { place: string; hours: WxHour[]; days: WxDay[]; look?: WidgetLook };

export function weatherWidget(w: Weather | null, place: string, now: Date, look?: WidgetLook): WeatherWidgetProps {
  if (!w) return { place, hours: [], days: [], look };
  const t = now.getTime(), r = Math.round, list = w.days.filter(d => d.key >= dayKey(now));
  const hours = list.flatMap((d: Day, di) => d.hours.filter(h => h.t + 3600e3 > t).map(h => ({
    m: r(h.t / 60e3), h: `${new Date(h.t).getHours()}h`, t: r(h.temp), hi: r(d.max), lo: r(d.min), w: word(h.code),
    i: `i_${iconKey(h.code, isNight(d, h.t))}`, p: `w_${lookPhoto(look, photoKey(h.code, d, h.t))}`, r: r(h.rain), d: di, n: isNight(d, h.t) ? 1 : 0,
  }))).slice(0, 78);
  const days = list.map(d => ({ n: shortDay(d.key), hi: r(d.max), lo: r(d.min), i: `i_${iconKey(d.code)}`, r: r(d.rain) }));
  return { place, hours, days, look };
}
