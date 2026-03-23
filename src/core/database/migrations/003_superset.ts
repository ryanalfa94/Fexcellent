import { SQLiteDatabase } from 'expo-sqlite';

export function up(db: SQLiteDatabase): void {
  db.execSync(
    `ALTER TABLE workout_exercises ADD COLUMN superset_group_id INTEGER`
  );
}
