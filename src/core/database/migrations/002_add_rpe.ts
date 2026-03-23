import { SQLiteDatabase } from 'expo-sqlite';

// RPE column was added in the initial migration — this migration is a no-op
// placeholder to maintain the migration sequence.
// In a future migration, this would add new columns or tables.
export function up(_db: SQLiteDatabase): void {
  // intentional no-op — RPE is already in 001_initial
}
