import { create } from 'zustand';
import { ActiveWorkoutSlice, createActiveWorkoutSlice } from './activeWorkoutSlice';
import { TimerSlice, createTimerSlice } from './timerSlice';
import { SettingsSlice, createSettingsSlice } from './settingsSlice';

export type RootStore = ActiveWorkoutSlice & TimerSlice & SettingsSlice;

export const useStore = create<RootStore>()((...args) => ({
  ...createActiveWorkoutSlice(...args),
  ...createTimerSlice(...args),
  ...createSettingsSlice(...args),
}));

// Typed selector hooks for common slices
export const useActiveWorkoutStore = <T>(selector: (state: ActiveWorkoutSlice) => T) =>
  useStore(selector);

export const useTimerStore = <T>(selector: (state: TimerSlice) => T) =>
  useStore(selector);

export const useSettingsStore = <T>(selector: (state: SettingsSlice) => T) =>
  useStore(selector);
