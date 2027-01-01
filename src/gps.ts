// Praćenje puta dok je ekran uključen: iPhone i web.
import * as Location from 'expo-location';
import { Platform } from 'react-native';
import { change } from './store';
import { type Live, step, TRKA } from './ruta';

/** Na Androidu radi i sa zaključanim ekranom (gps.android.ts). */
export const BEHIND = false;
let sub: Location.LocationSubscription | null = null;
export async function startGps(): Promise<'da' | 'ne' | 'gruba'> {
  const p = await Location.requestForegroundPermissionsAsync(); if (!p.granted) return 'ne'; if (Platform.OS === 'ios' && (p.ios as { accuracy?: string } | undefined)?.accuracy === 'reduced') return 'gruba';
  sub?.remove(); sub = await Location.watchPositionAsync({ accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 4, timeInterval: 2000 }, l => { void change<Live | null>(TRKA, null, v => v && step(v, { lat: l.coords.latitude, lon: l.coords.longitude, t: l.timestamp, near: l.coords.accuracy })); }); return 'da';
}
export async function stopGps(): Promise<void> { sub?.remove(); sub = null; }
export const gpsRuns = async () => !!sub;
