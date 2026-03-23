export type TimerStatus = 'idle' | 'running' | 'paused' | 'finished';

export interface TimerState {
  status: TimerStatus;
  duration: number;       // total duration in seconds
  startTime: number | null;    // wall clock ms when timer started/resumed
  pausedAt: number | null;     // wall clock ms when paused
  remainingAtPause: number;    // seconds remaining when paused
}

export interface PersistedTimerState {
  startTime: number | null;
  duration: number;
  isPaused: boolean;
  pausedAt: number | null;
  remainingAtPause: number;
}

export const TIMER_PRESETS_SECONDS = [30, 60, 90, 120, 180, 300] as const;
export type TimerPreset = typeof TIMER_PRESETS_SECONDS[number];
