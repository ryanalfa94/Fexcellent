import { StateCreator } from 'zustand';
import { WeightUnit, DistanceUnit, DarkMode, FirstDayOfWeek, FitnessLevel, FitnessGoal, SessionLength } from '../../features/workout/types/workout.types';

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
  fitnessLevel: FitnessLevel | null;
  fitnessGoal: FitnessGoal | null;
  sessionLength: SessionLength | null;
  weeklyVolumeGoal: number;

  setWeightUnit: (unit: WeightUnit) => void;
  setDistanceUnit: (unit: DistanceUnit) => void;
  setWeeklyGoal: (goal: number) => void;
  setDefaultRestDuration: (seconds: number) => void;
  setAutoStartTimer: (enabled: boolean) => void;
  setHapticsEnabled: (enabled: boolean) => void;
  setDarkMode: (mode: DarkMode) => void;
  setFirstDayOfWeek: (day: FirstDayOfWeek) => void;
  setOnboardingComplete: (complete: boolean) => void;
  setFitnessLevel: (level: FitnessLevel) => void;
  setFitnessGoal: (goal: FitnessGoal) => void;
  setSessionLength: (length: SessionLength) => void;
  setWeeklyVolumeGoal: (goal: number) => void;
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
  firstDayOfWeek: 1,
  onboardingComplete: false,
  fitnessLevel: null,
  fitnessGoal: null,
  sessionLength: null,
  weeklyVolumeGoal: 10000,

  setWeightUnit: (unit) => set({ weightUnit: unit }),
  setDistanceUnit: (unit) => set({ distanceUnit: unit }),
  setWeeklyGoal: (goal) => set({ weeklyGoal: goal }),
  setDefaultRestDuration: (seconds) => set({ defaultRestDuration: seconds }),
  setAutoStartTimer: (enabled) => set({ autoStartTimer: enabled }),
  setHapticsEnabled: (enabled) => set({ hapticsEnabled: enabled }),
  setDarkMode: (mode) => set({ darkMode: mode }),
  setFirstDayOfWeek: (day) => set({ firstDayOfWeek: day }),
  setOnboardingComplete: (complete) => set({ onboardingComplete: complete }),
  setFitnessLevel: (level) => set({ fitnessLevel: level }),
  setFitnessGoal: (goal) => set({ fitnessGoal: goal }),
  setSessionLength: (length) => set({ sessionLength: length }),
  setWeeklyVolumeGoal: (goal) => set({ weeklyVolumeGoal: goal }),
  loadSettings: (settings) => set(settings as Partial<SettingsSlice>),
});
