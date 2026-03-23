import { SQLiteDatabase } from 'expo-sqlite';

export function up(db: SQLiteDatabase): void {
  // Run each statement individually — multi-statement execSync can silently
  // fail on some SQLite builds if any statement errors mid-string.

  db.execSync(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    display_name TEXT,
    bodyweight REAL,
    height REAL,
    date_of_birth TEXT,
    avatar_uri TEXT,
    weight_unit TEXT NOT NULL DEFAULT 'kg',
    distance_unit TEXT NOT NULL DEFAULT 'km',
    weekly_goal INTEGER NOT NULL DEFAULT 3,
    default_rest_duration INTEGER NOT NULL DEFAULT 90,
    auto_start_timer INTEGER NOT NULL DEFAULT 1,
    haptics_enabled INTEGER NOT NULL DEFAULT 1,
    dark_mode TEXT NOT NULL DEFAULT 'auto',
    first_day_of_week TEXT NOT NULL DEFAULT 'monday',
    onboarding_complete INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`);

  db.execSync(`CREATE TABLE IF NOT EXISTS exercises (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    muscle_group TEXT NOT NULL DEFAULT 'other',
    equipment TEXT NOT NULL DEFAULT 'other',
    movement_type TEXT NOT NULL DEFAULT 'other',
    is_bodyweight INTEGER NOT NULL DEFAULT 0,
    is_custom INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  )`);

  // templates before workout_sessions so FK is valid
  db.execSync(`CREATE TABLE IF NOT EXISTS templates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    last_used_at INTEGER,
    use_count INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`);

  db.execSync(`CREATE TABLE IF NOT EXISTS workout_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'custom',
    started_at INTEGER NOT NULL,
    finished_at INTEGER,
    notes TEXT,
    duration_seconds INTEGER,
    template_id INTEGER REFERENCES templates(id) ON DELETE SET NULL,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`);

  db.execSync(`CREATE TABLE IF NOT EXISTS workout_exercises (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    workout_id INTEGER NOT NULL REFERENCES workout_sessions(id) ON DELETE CASCADE,
    exercise_id INTEGER NOT NULL REFERENCES exercises(id),
    position INTEGER NOT NULL DEFAULT 0,
    notes TEXT,
    rest_override INTEGER,
    created_at INTEGER NOT NULL
  )`);

  db.execSync(`CREATE TABLE IF NOT EXISTS sets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    workout_exercise_id INTEGER NOT NULL REFERENCES workout_exercises(id) ON DELETE CASCADE,
    position INTEGER NOT NULL DEFAULT 0,
    reps INTEGER,
    weight REAL,
    set_type TEXT NOT NULL DEFAULT 'working',
    rpe REAL,
    notes TEXT,
    is_complete INTEGER NOT NULL DEFAULT 0,
    completed_at INTEGER,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`);

  db.execSync(`CREATE TABLE IF NOT EXISTS template_exercises (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    template_id INTEGER NOT NULL REFERENCES templates(id) ON DELETE CASCADE,
    exercise_id INTEGER NOT NULL REFERENCES exercises(id),
    position INTEGER NOT NULL DEFAULT 0,
    default_sets INTEGER NOT NULL DEFAULT 3,
    default_reps INTEGER,
    default_weight REAL,
    default_rest INTEGER
  )`);

  db.execSync(`CREATE TABLE IF NOT EXISTS personal_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    exercise_id INTEGER NOT NULL REFERENCES exercises(id),
    weight REAL NOT NULL,
    reps INTEGER NOT NULL,
    achieved_at INTEGER NOT NULL,
    workout_session_id INTEGER NOT NULL REFERENCES workout_sessions(id) ON DELETE CASCADE
  )`);

  db.execSync(`CREATE INDEX IF NOT EXISTS idx_workout_exercises_workout_id ON workout_exercises(workout_id)`);
  db.execSync(`CREATE INDEX IF NOT EXISTS idx_sets_workout_exercise_id ON sets(workout_exercise_id)`);
  db.execSync(`CREATE INDEX IF NOT EXISTS idx_workout_sessions_started_at ON workout_sessions(started_at DESC)`);
  db.execSync(`CREATE INDEX IF NOT EXISTS idx_personal_records_exercise_id ON personal_records(exercise_id)`);
}
