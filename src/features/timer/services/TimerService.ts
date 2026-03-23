import AsyncStorage from '@react-native-async-storage/async-storage';
import { TIMER_STORAGE_KEY } from '../../../core/utils/constants';
import { PersistedTimerState } from '../types/timer.types';
import { NotificationService } from '../../../core/notifications/NotificationService';

export class TimerService {
  static async persist(state: PersistedTimerState): Promise<void> {
    await AsyncStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(state));
  }

  static async restore(): Promise<PersistedTimerState | null> {
    const raw = await AsyncStorage.getItem(TIMER_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PersistedTimerState;
  }

  static async clear(): Promise<void> {
    await AsyncStorage.removeItem(TIMER_STORAGE_KEY);
    await NotificationService.cancelTimerNotification();
  }

  /**
   * Compute remaining seconds from persisted state + current wall clock.
   * This is the core trick — we never store a countdown value.
   */
  static computeRemaining(state: PersistedTimerState): number {
    if (state.isPaused) return Math.max(0, state.remainingAtPause);
    if (!state.startTime) return state.duration;

    const elapsedSeconds = (Date.now() - state.startTime) / 1000;
    return Math.max(0, state.remainingAtPause - elapsedSeconds);
  }

  static async startWithNotification(durationSeconds: number): Promise<void> {
    const state: PersistedTimerState = {
      startTime: Date.now(),
      duration: durationSeconds,
      isPaused: false,
      pausedAt: null,
      remainingAtPause: durationSeconds,
    };
    await this.persist(state);
    await NotificationService.scheduleTimerNotification(durationSeconds);
  }

  static async pauseNotification(remainingSeconds: number): Promise<void> {
    await NotificationService.cancelTimerNotification();
    const state: PersistedTimerState = {
      startTime: null,
      duration: remainingSeconds,
      isPaused: true,
      pausedAt: Date.now(),
      remainingAtPause: remainingSeconds,
    };
    await this.persist(state);
  }

  static async resumeNotification(remainingSeconds: number): Promise<void> {
    const state: PersistedTimerState = {
      startTime: Date.now(),
      duration: remainingSeconds,
      isPaused: false,
      pausedAt: null,
      remainingAtPause: remainingSeconds,
    };
    await this.persist(state);
    await NotificationService.scheduleTimerNotification(remainingSeconds);
  }
}
