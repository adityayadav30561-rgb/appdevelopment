import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

// Browsers only allow vibration after a real touch, so wait for one (desktop mice never vibrate).
let touched = false;
if (Platform.OS === 'web' && typeof window !== 'undefined') {
  window.addEventListener('touchstart', () => (touched = true), { once: true, passive: true });
}

/** Haptics on phones; a short vibration on Android browsers; nothing elsewhere. */
const vibrate = (ms: number | number[]) => {
  if (touched && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(ms);
    } catch {}
  }
};

export const haptic = {
  tap: () => (Platform.OS === 'web' ? vibrate(8) : Haptics.selectionAsync().catch(() => {})),
  press: () => (Platform.OS === 'web' ? vibrate(12) : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})),
  heavy: () => (Platform.OS === 'web' ? vibrate(24) : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {})),
  success: () => (Platform.OS === 'web' ? vibrate([12, 40, 18]) : Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {})),
  error: () => (Platform.OS === 'web' ? vibrate([30, 30, 30]) : Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {})),
};
