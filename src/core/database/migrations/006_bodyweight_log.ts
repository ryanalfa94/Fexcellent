import { SQLiteDatabase } from 'expo-sqlite';

export function up(db: SQLiteDatabase): void {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS bodyweight_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      weight REAL NOT NULL,
      logged_at INTEGER NOT NULL
    );
  `);
}
