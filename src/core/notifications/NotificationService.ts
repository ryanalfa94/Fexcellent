import { TIMER_NOTIFICATION_ID } from '../utils/constants';

// Lazy-load expo-notifications to avoid crashing in Expo Go at import time.
// expo-notifications calls addPushTokenListener during module init, which throws in Expo Go.
// We detect Expo Go via expo-constants and skip the import entirely in that environment.
function isExpoGo(): boolean {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Constants = require('expo-constants').default;
    return Constants?.appOwnership === 'expo';
  } catch {
    return false;
  }
}

function getNotifications(): typeof import('expo-notifications') | null {
  if (isExpoGo()) return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('expo-notifications') as typeof import('expo-notifications');
  } catch {
    return null;
  }
}

let handlerSet = false;
function ensureHandler(): void {
  if (handlerSet) return;
  const N = getNotifications();
  if (!N) return;
  handlerSet = true;
  N.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export class NotificationService {
  static async requestPermissions(): Promise<boolean> {
    const N = getNotifications();
    if (!N) return false;
    try {
      const { status } = await N.requestPermissionsAsync();
      return status === 'granted';
    } catch {
      return false;
    }
  }

  static async scheduleTimerNotification(seconds: number): Promise<string> {
    ensureHandler();
    const N = getNotifications();
    if (!N) return '';
    try {
      await N.cancelScheduledNotificationAsync(TIMER_NOTIFICATION_ID);
      const id = await N.scheduleNotificationAsync({
        identifier: TIMER_NOTIFICATION_ID,
        content: { title: 'Rest Over', body: 'Time to get back to it!', sound: true },
        trigger: {
          type: N.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds,
          repeats: false,
        },
      });
      return id;
    } catch {
      return '';
    }
  }

  static async cancelTimerNotification(): Promise<void> {
    const N = getNotifications();
    if (!N) return;
    try {
      await N.cancelScheduledNotificationAsync(TIMER_NOTIFICATION_ID);
    } catch { /* ignore */ }
  }

  static async scheduleWorkoutReminder(hour: number, minute: number): Promise<void> {
    ensureHandler();
    const N = getNotifications();
    if (!N) return;
    try {
      await N.cancelScheduledNotificationAsync('workout-reminder');
      await N.scheduleNotificationAsync({
        identifier: 'workout-reminder',
        content: { title: 'Time to train', body: 'Your workout is waiting for you!' },
        trigger: { type: N.SchedulableTriggerInputTypes.DAILY, hour, minute },
      });
    } catch { /* ignore */ }
  }

  static async cancelWorkoutReminder(): Promise<void> {
    const N = getNotifications();
    if (!N) return;
    try {
      await N.cancelScheduledNotificationAsync('workout-reminder');
    } catch { /* ignore */ }
  }
}
