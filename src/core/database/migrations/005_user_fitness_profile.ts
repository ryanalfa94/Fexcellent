import { SQLiteDatabase } from 'expo-sqlite';

export function up(db: SQLiteDatabase): void {
  const addCol = (col: string) => {
    try { db.execSync(`ALTER TABLE users ADD COLUMN ${col}`); } catch {}
  };
  addCol('fitness_level TEXT');
  addCol('fitness_goal TEXT');
  addCol('session_length INTEGER');
  addCol('weekly_volume_goal INTEGER');
}
