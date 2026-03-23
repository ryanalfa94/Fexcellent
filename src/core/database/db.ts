import * as SQLite from 'expo-sqlite';

let _db: SQLite.SQLiteDatabase | null = null;

export function getDatabase(): SQLite.SQLiteDatabase {
  if (!_db) {
    _db = SQLite.openDatabaseSync('flexcellent.db');
    // Enable WAL mode for better performance
    _db.execSync('PRAGMA journal_mode=WAL;');
    _db.execSync('PRAGMA foreign_keys=ON;');
  }
  return _db;
}

export function closeDatabase(): void {
  if (_db) {
    _db.closeSync();
    _db = null;
  }
}
