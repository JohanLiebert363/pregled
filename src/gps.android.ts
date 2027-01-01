// Praćenje puta na Androidu: servis sa stalnim obaveštenjem, pa radi i kad je telefon u džepu. Uvozi se iz App.tsx, jer posao mora da postoji pre ekrana.
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { tr } from './i18n';
import { type Live, step, TRKA } from './ruta';
import { change } from './store';

export const BEHIND = true;
const TASK = 'pregled-trka';
TaskManager.defineTask<{ locations?: Location.LocationObject[] }>(TASK, async ({ data, error }) => {
  if (error || !data?.locations?.length) return;
  await change<Live | null>(TRKA, null, v => data.locations!.reduce<Live | null>((a, l) => a && step(a, { lat: l.coords.latitude, lon: l.coords.longitude, t: l.timestamp, near: l.coords.accuracy }), v)).catch(e => console.warn('Trčanje', e instanceof Error ? e.message : e));
});
export async function startGps(): Promise<'da' | 'ne' | 'gruba'> {
  const p = await Location.requestForegroundPermissionsAsync(); if (!p.granted) return 'ne'; if (p.android?.accuracy === 'coarse') return 'gruba';
  await Location.startLocationUpdatesAsync(TASK, { accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 4, timeInterval: 2000, deferredUpdatesInterval: 0, foregroundService: { notificationTitle: tr('Trčanje je u toku'), notificationBody: tr('Pregled beleži put. Dodirni da se vratiš.'), notificationColor: '#E4F91C' } }); return 'da';
}
export const gpsRuns = () => Location.hasStartedLocationUpdatesAsync(TASK).catch(() => false);
export async function stopGps(): Promise<void> { if (await gpsRuns()) await Location.stopLocationUpdatesAsync(TASK); }
