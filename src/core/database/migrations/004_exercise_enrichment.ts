import { SQLiteDatabase } from 'expo-sqlite';

export function up(db: SQLiteDatabase): void {
  // Add enrichment columns (safe to run multiple times due to IF NOT EXISTS equivalent)
  const addColumn = (col: string) => {
    try { db.execSync(`ALTER TABLE exercises ADD COLUMN ${col}`); } catch {}
  };

  addColumn('level TEXT');
  addColumn('force TEXT');
  addColumn('instructions TEXT');
  addColumn('secondary_muscles TEXT');
  addColumn('source_id TEXT');

  // Clear seeded (non-custom) exercises so the new 873-exercise library
  // is seeded fresh on next app launch.
  db.execSync('DELETE FROM exercises WHERE is_custom = 0');
}
