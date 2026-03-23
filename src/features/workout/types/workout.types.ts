// ─────────────────────────────────────────────
// Core domain entities — pure TypeScript, zero deps
// ─────────────────────────────────────────────

export type WeightUnit = 'kg' | 'lbs';
export type DistanceUnit = 'km' | 'miles';
export type DarkMode = 'auto' | 'light' | 'dark';
export type FirstDayOfWeek = 'monday' | 'sunday';

export type WorkoutType =
  | 'push'
  | 'pull'
  | 'legs'
  | 'upper'
  | 'lower'
  | 'full_body'
  | 'cardio'
  | 'custom';

export type SetType = 'working' | 'warmup' | 'drop' | 'failure';

export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'legs'
  | 'glutes'
  | 'core'
  | 'cardio'
  | 'full_body'
  | 'other';

export type Equipment =
  | 'barbell'
  | 'dumbbell'
  | 'bodyweight'
  | 'machine'
  | 'cable'
  | 'cardio'
  | 'other';

export type MovementType =
  | 'compound'
  | 'isolation'
  | 'cardio'
  | 'other';

// ─────────────────────────────────────────────
// Entities
// ─────────────────────────────────────────────

export interface UserProfile {
  id: number;
  displayName?: string;
  bodyweight?: number;
  height?: number;
  dateOfBirth?: string;
  avatarUri?: string;
  weightUnit: WeightUnit;
  distanceUnit: DistanceUnit;
  weeklyGoal: number;
  defaultRestDuration: number; // seconds
  autoStartTimer: boolean;
  hapticsEnabled: boolean;
  darkMode: DarkMode;
  firstDayOfWeek: FirstDayOfWeek;
  onboardingComplete: boolean;
  createdAt: number; // Unix ms
  updatedAt: number;
}

export interface Exercise {
  id: number;
  name: string;
  muscleGroup: MuscleGroup;
  equipment: Equipment;
  movementType: MovementType;
  isBodyweight: boolean;
  isCustom: boolean;
  createdAt: number;
}

export interface WorkoutSet {
  id: number;
  workoutExerciseId: number;
  position: number;
  reps?: number;
  weight?: number;
  setType: SetType;
  rpe?: number;
  notes?: string;
  isComplete: boolean;
  completedAt?: number;
  createdAt: number;
  updatedAt: number;
}

export interface WorkoutExercise {
  id: number;
  workoutId: number;
  exerciseId: number;
  position: number;
  notes?: string;
  restOverride?: number; // seconds
  supersetGroupId?: number;
  createdAt: number;
  sets: WorkoutSet[];
  // Joined fields (populated by repo when fetching full workout)
  exercise?: Exercise;
}

export interface WorkoutSession {
  id: number;
  name: string;
  type: WorkoutType;
  startedAt: number;
  finishedAt?: number;
  notes?: string;
  durationSeconds?: number;
  templateId?: number;
  createdAt: number;
  updatedAt: number;
  exercises: WorkoutExercise[];
}

export interface Template {
  id: number;
  name: string;
  description?: string;
  lastUsedAt?: number;
  useCount: number;
  createdAt: number;
  updatedAt: number;
}

export interface TemplateExercise {
  id: number;
  templateId: number;
  exerciseId: number;
  position: number;
  defaultSets: number;
  defaultReps?: number;
  defaultWeight?: number;
  defaultRest?: number;
}

export interface PersonalRecord {
  id: number;
  exerciseId: number;
  weight: number;
  reps: number;
  achievedAt: number;
  workoutSessionId: number;
}

// ─────────────────────────────────────────────
// Result types
// ─────────────────────────────────────────────

export interface CompleteSetResult {
  set: WorkoutSet;
  isNewPR: boolean;
  personalRecord?: PersonalRecord;
}

export interface WorkoutSummary {
  session: WorkoutSession;
  totalSets: number;
  totalVolume: number;
  exerciseCount: number;
  durationSeconds: number;
  newPRs: PersonalRecord[];
}
