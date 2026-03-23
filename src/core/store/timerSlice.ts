import { StateCreator } from 'zustand';
import { TimerState, TimerStatus } from '../../features/timer/types/timer.types';

export interface TimerSlice {
  timer: TimerState;
  setTimerStatus: (status: TimerStatus) => void;
  setTimerDuration: (duration: number) => void;
  startTimer: (duration: number) => void;
  pauseTimer: (remainingSeconds: number) => void;
  resumeTimer: () => void;
  resetTimer: () => void;
  finishTimer: () => void;
  adjustTimer: (deltaSeconds: number, currentRemaining: number) => void;
}

const initialTimer: TimerState = {
  status: 'idle',
  duration: 90,
  startTime: null,
  pausedAt: null,
  remainingAtPause: 90,
};

export const createTimerSlice: StateCreator<TimerSlice> = (set) => ({
  timer: initialTimer,

  setTimerStatus: (status) =>
    set((state) => ({ timer: { ...state.timer, status } })),

  setTimerDuration: (duration) =>
    set((state) => ({ timer: { ...state.timer, duration, remainingAtPause: duration } })),

  startTimer: (duration) =>
    set({
      timer: {
        status: 'running',
        duration,
        startTime: Date.now(),
        pausedAt: null,
        remainingAtPause: duration,
      },
    }),

  pauseTimer: (remainingSeconds) =>
    set((state) => ({
      timer: {
        ...state.timer,
        status: 'paused',
        pausedAt: Date.now(),
        remainingAtPause: remainingSeconds,
      },
    })),

  resumeTimer: () =>
    set((state) => ({
      timer: {
        ...state.timer,
        status: 'running',
        startTime: Date.now(),
        pausedAt: null,
      },
    })),

  resetTimer: () =>
    set((state) => ({
      timer: {
        ...state.timer,
        status: 'idle',
        startTime: null,
        pausedAt: null,
        remainingAtPause: state.timer.duration,
      },
    })),

  finishTimer: () =>
    set((state) => ({
      timer: {
        ...state.timer,
        status: 'finished',
        remainingAtPause: 0,
      },
    })),

  adjustTimer: (deltaSeconds, currentRemaining) =>
    set((state) => {
      const newRemaining = Math.max(0, currentRemaining + deltaSeconds);
      if (state.timer.status === 'paused') {
        return {
          timer: { ...state.timer, remainingAtPause: newRemaining },
        };
      }
      // Running — shift the start time to effectively add/remove time
      const newStartTime = state.timer.startTime
        ? state.timer.startTime - deltaSeconds * 1000
        : Date.now() - (state.timer.duration - newRemaining) * 1000;
      return {
        timer: { ...state.timer, startTime: newStartTime },
      };
    }),
});
