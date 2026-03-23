import { StateCreator } from 'zustand';
import { WeightUnit, DistanceUnit, DarkMode, FirstDayOfWeek } from '../../features/workout/types/workout.types';

export interface SettingsSlice {
  weightUnit: WeightUnit;
  distanceUnit: DistanceUnit;
  weeklyGoal: number;
  defaultRestDuration: number;
  autoStartTimer: boolean;
  hapticsEnabled: boolean;
  darkMode: DarkMode;
  firstDayOfWeek: FirstDayOfWeek;
  onboardingComplete: boolean;

  setWeightUnit: (unit: WeightUnit) => void;
  setDistanceUnit: (unit: DistanceUnit) => void;
  setWeeklyGoal: (goal: number) => void;
  setDefaultRestDuration: (seconds: number) => void;
  setAutoStartTimer: (enabled: boolean) => void;
  setHapticsEnabled: (enabled: boolean) => void;
  setDarkMode: (mode: DarkMode) => void;
  setFirstDayOfWeek: (day: FirstDayOfWeek) => void;
  setOnboardingComplete: (complete: boolean) => void;
  loadSettings: (settings: Partial<SettingsSlice>) => void;
}

export const createSettingsSlice: StateCreator<SettingsSlice> = (set) => ({
  weightUnit: 'kg',
  distanceUnit: 'km',
  weeklyGoal: 3,
  defaultRestDuration: 90,
  autoStartTimer: true,
  hapticsEnabled: true,
  darkMode: 'auto',
  firstDayOfWeek: 'monday',
  onboardingComplete: false,

  setWeightUnit: (unit) => set({ weightUnit: unit }),
  setDistanceUnit: (unit) => set({ distanceUnit: unit }),
  setWeeklyGoal: (goal) => set({ weeklyGoal: goal }),
  setDefaultRestDuration: (seconds) => set({ defaultRestDuration: seconds }),
  setAutoStartTimer: (enabled) => set({ autoStartTimer: enabled }),
  setHapticsEnabled: (enabled) => set({ hapticsEnabled: enabled }),
  setDarkMode: (mode) => set({ darkMode: mode }),
  setFirstDayOfWeek: (day) => set({ firstDayOfWeek: day }),
  setOnboardingComplete: (complete) => set({ onboardingComplete: complete }),
  loadSettings: (settings) => set(settings as Partial<SettingsSlice>),
});
