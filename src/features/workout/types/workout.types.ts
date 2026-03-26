// ─────────────────────────────────────────────
// Core domain entities — pure TypeScript, zero deps
// ─────────────────────────────────────────────

export type WeightUnit = 'kg' | 'lbs';
export type DistanceUnit = 'km' | 'miles';
export type DarkMode = 'auto' | 'light' | 'dark';
export type FirstDayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat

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
  | 'forearms'
  | 'legs'
  | 'quadriceps'
  | 'hamstrings'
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
  | 'kettlebell'
  | 'bands'
  | 'cardio'
  | 'other';

export type ExerciseLevel = 'beginner' | 'intermediate' | 'expert';
export type ExerciseForce = 'push' | 'pull' | 'static';

export type FitnessLevel = 'beginner' | 'intermediate' | 'advanced';
export type FitnessGoal = 'strength' | 'muscle' | 'fat_loss' | 'general_fitness';
export type SessionLength = 30 | 45 | 60 | 90;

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
  fitnessLevel?: FitnessLevel;
  fitnessGoal?: FitnessGoal;
  sessionLength?: SessionLength;
  weeklyVolumeGoal?: number;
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
  // Enrichment fields (from free-exercise-db, absent on custom exercises)
  level?: ExerciseLevel;
  force?: ExerciseForce;
  instructions?: string[];
  secondaryMuscles?: string[];
  sourceId?: string;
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
