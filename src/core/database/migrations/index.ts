import { SQLiteDatabase } from 'expo-sqlite';
import { up as migration001 } from './001_initial';
import { up as migration002 } from './002_add_rpe';
import { up as migration003 } from './003_superset';
import { up as migration004 } from './004_exercise_enrichment';
import { up as migration005 } from './005_user_fitness_profile';
import { up as migration006 } from './006_bodyweight_log';

interface Migration {
  version: number;
  up: (db: SQLiteDatabase) => void;
}

const migrations: Migration[] = [
  { version: 1, up: migration001 },
  { version: 2, up: migration002 },
  { version: 3, up: migration003 },
  { version: 4, up: migration004 },
  { version: 5, up: migration005 },
  { version: 6, up: migration006 },
];

export function runMigrations(db: SQLiteDatabase): void {
  // Ensure the migrations tracking table exists
  db.execSync(`
    CREATE TABLE IF NOT EXISTS migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      version INTEGER NOT NULL UNIQUE,
      applied_at INTEGER NOT NULL
    );
  `);

  const appliedVersions = db
    .getAllSync<{ version: number }>('SELECT version FROM migrations ORDER BY version ASC')
    .map((row) => row.version);

  for (const migration of migrations) {
    if (!appliedVersions.includes(migration.version)) {
      migration.up(db);
      db.runSync('INSERT INTO migrations (version, applied_at) VALUES (?, ?)', [
        migration.version,
        Date.now(),
      ]);
    }
  }
}
