// Raw SQLite row types — exactly mirrors the DB schema
// These are NOT domain entities — use mappers to convert

export interface UserRow {
  id: number;
  display_name: string | null;
  bodyweight: number | null;
  height: number | null;
  date_of_birth: string | null;
  avatar_uri: string | null;
  weight_unit: 'kg' | 'lbs';
  distance_unit: 'km' | 'miles';
  weekly_goal: number;
  default_rest_duration: number;
  auto_start_timer: number; // 0 | 1
  haptics_enabled: number; // 0 | 1
  dark_mode: 'auto' | 'light' | 'dark';
  first_day_of_week: string; // stored as '0'–'6', legacy values 'monday'/'sunday' handled on read
  onboarding_complete: number; // 0 | 1
  fitness_level: string | null;
  fitness_goal: string | null;
  session_length: number | null;
  weekly_volume_goal: number | null;
  created_at: number;
  updated_at: number;
}

export interface WorkoutSessionRow {
  id: number;
  name: string;
  type: string;
  started_at: number;
  finished_at: number | null;
  notes: string | null;
  duration_seconds: number | null;
  template_id: number | null;
  created_at: number;
  updated_at: number;
}

export interface WorkoutExerciseRow {
  id: number;
  workout_id: number;
  exercise_id: number;
  position: number;
  notes: string | null;
  rest_override: number | null;
  superset_group_id: number | null;
  created_at: number;
}

export interface ExerciseRow {
  id: number;
  name: string;
  muscle_group: string;
  equipment: string;
  movement_type: string;
  is_bodyweight: number; // 0 | 1
  is_custom: number; // 0 | 1
  created_at: number;
  // Enrichment fields added in migration 004
  level: string | null;
  force: string | null;
  instructions: string | null;       // JSON-serialised string[]
  secondary_muscles: string | null;  // JSON-serialised string[]
  source_id: string | null;
}

export interface SetRow {
  id: number;
  workout_exercise_id: number;
  position: number;
  reps: number | null;
  weight: number | null;
  set_type: 'working' | 'warmup' | 'drop' | 'failure';
  rpe: number | null;
  notes: string | null;
  is_complete: number; // 0 | 1
  completed_at: number | null;
  created_at: number;
  updated_at: number;
}

export interface TemplateRow {
  id: number;
  name: string;
  description: string | null;
  last_used_at: number | null;
  use_count: number;
  created_at: number;
  updated_at: number;
}

export interface TemplateExerciseRow {
  id: number;
  template_id: number;
  exercise_id: number;
  position: number;
  default_sets: number;
  default_reps: number | null;
  default_weight: number | null;
  default_rest: number | null;
}

export interface PersonalRecordRow {
  id: number;
  exercise_id: number;
  weight: number;
  reps: number;
  achieved_at: number;
  workout_session_id: number;
}

export interface MigrationRow {
  id: number;
  version: number;
  applied_at: number;
}
