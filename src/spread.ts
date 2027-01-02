// Promena teme koja se širi od mesta dodira. Android zadrži sliku starog ekrana, a u njoj raste krug kroz koji se vidi nova tema.
import { requireOptionalNativeModule } from 'expo';
import { AccessibilityInfo } from 'react-native';

type Native = { snap(): Promise<boolean>; spread(x: number, y: number): void };
const native = requireOptionalNativeModule<Native>('Tema');
let touch = { x: -1, y: -1, at: 0 };
/** Gde je prst poslednji put bio. Odatle kreće širenje. */
export const touched = (x: number, y: number) => { touch = { x, y, at: Date.now() }; };

export async function spreadTheme(change: () => void): Promise<void> {
  const ready = !!native && !(await AccessibilityInfo.isReduceMotionEnabled().catch(() => true)) && (await native.snap().catch(() => false));
  change();
  if (!ready) return;
  const here = Date.now() - touch.at < 2500;
  // Nova tema mora prvo da se nacrta ispod slike.
  setTimeout(() => native?.spread(here ? touch.x : -1, here ? touch.y : -1), 90);
}
