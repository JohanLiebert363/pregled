import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/** Vibration is a nicety: it must never break or delay what you tapped. */
function quietly(play: () => Promise<void>): void {
  if (Platform.OS === 'web') return;
  try {
    play().catch(() => {});
  } catch {
    // This phone or app build has no vibration.
  }
}

export const tick = () => quietly(() => Haptics.selectionAsync());
export const tap = () => quietly(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
export const success = () => quietly(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
