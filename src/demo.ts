// Podaci za web prikaz (EXPO_PUBLIC_DEMO=1). Aplikacija na telefonu ih ne koristi.
import type { CalEvent, Day, Task, Weather } from './brief';
import { addDays, dayKey } from './brief';
import type { News } from './data';
export const DEMO = process.env.EXPO_PUBLIC_DEMO === '1';
const mk = (n: number, lo: number, hi: number, code: (h: number) => number): Day => {
  const d = addDays(new Date(), n), at = (h: number, m = 0) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m).getTime();
  const hours = Array.from({ length: 24 }, (_, h) => {
    const temp = lo + (hi - lo) * Math.max(0, Math.sin(((h - 6) / 17) * Math.PI)) ** 1.3 + Math.sin(h * 1.1) * 0.35, c = code(h);
    return { t: at(h), temp, feels: temp - 3, rain: c > 50 ? 75 : 10, code: c, wind: 9 + h / 3, hum: 62 + (h % 9), aqi: 48 + h };
  });
  return { key: dayKey(d), min: lo, max: hi, code: code(12), rain: code(12) > 50 ? 75 : 15, sunrise: at(7, 14), sunset: at(16, 4), uv: 1.4, hours };
};
export const demoWeather = (): Weather => ({ fetched: Date.now(), days: [mk(-1, 2, 9, () => 1), mk(0, 1, 8, h => (h >= 14 && h < 21 ? 61 : 2)), mk(1, -2, 3, h => (h >= 7 && h < 13 ? 73 : 3)), mk(2, -4, 2, () => 0), mk(3, 0, 5, () => 45), mk(4, 3, 9, () => 63), mk(5, 4, 11, () => 1), mk(6, 2, 7, () => 3)] });
export const demoEvents = (): CalEvent[] => {
  const e = (n: number, h: number, m: number, title: string, place?: string) => { const d = addDays(new Date(), n), s = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m).getTime(); return { id: title, title, start: s, end: s + 3600e3, allDay: false, place }; };
  return [e(0, 10, 30, 'Zubar', 'Primer iz kalendara'), e(0, 18, 0, 'Trening', 'Primer iz kalendara'), e(1, 9, 0, 'Sastanak', 'Primer iz kalendara'), e(3, 8, 0, 'Voz za Novi Sad', 'Primer iz kalendara'), e(5, 20, 0, 'Rođendan', 'Primer iz kalendara')];
};
export const demoTasks = (): Task[] => [
  { id: '1', title: 'Kupi hleb i mleko', date: dayKey(new Date()), done: false },
  { id: '2', title: 'Plati internet', date: dayKey(new Date()), done: true },
  { id: '3', title: 'Pošalji mejl', date: dayKey(addDays(new Date(), 1)), time: '12:00', done: false },
  { id: '4', title: 'Vitamini', date: dayKey(new Date()), time: '08:00', done: false, every: [0, 1, 2, 3, 4, 5, 6] }];
export const demoNews = (): News[] => ['Ovde stoji prvi naslov iz izvora koji izabereš', 'Drugi naslov, dodir otvara celu vest', 'Treći naslov, izvor menjaš u podešavanjima'].map((title, i) => ({ title, link: 'https://n1info.rs/', at: Date.now() - (i + 1) * 25 * 60e3 }));
