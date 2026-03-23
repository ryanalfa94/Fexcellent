import { getDatabase } from '../db';
import { PersonalRecordRow } from '../../types/database.types';
import { PersonalRecord } from '../../../features/workout/types/workout.types';

export class PersonalRecordRepository {
  private get db() {
    return getDatabase();
  }

  create(data: Omit<PersonalRecord, 'id'>): PersonalRecord {
    const result = this.db.runSync(
      `INSERT INTO personal_records (exercise_id, weight, reps, achieved_at, workout_session_id)
       VALUES (?, ?, ?, ?, ?)`,
      [data.exerciseId, data.weight, data.reps, data.achievedAt, data.workoutSessionId]
    );
    return { ...data, id: result.lastInsertRowId };
  }

  findByExercise(exerciseId: number): PersonalRecord[] {
    const rows = this.db.getAllSync<PersonalRecordRow>(
      'SELECT * FROM personal_records WHERE exercise_id = ? ORDER BY achieved_at DESC',
      [exerciseId]
    );
    return rows.map(this.rowToDomain);
  }

  findBestForExercise(exerciseId: number): PersonalRecord | null {
    const row = this.db.getFirstSync<PersonalRecordRow>(
      'SELECT * FROM personal_records WHERE exercise_id = ? ORDER BY weight DESC, reps DESC LIMIT 1',
      [exerciseId]
    );
    return row ? this.rowToDomain(row) : null;
  }

  findBySession(workoutSessionId: number): PersonalRecord[] {
    const rows = this.db.getAllSync<PersonalRecordRow>(
      'SELECT * FROM personal_records WHERE workout_session_id = ? ORDER BY achieved_at ASC',
      [workoutSessionId]
    );
    return rows.map(this.rowToDomain);
  }

  isNewRecord(exerciseId: number, weight: number, reps: number): boolean {
    const row = this.db.getFirstSync<{ count: number }>(
      'SELECT COUNT(*) as count FROM personal_records WHERE exercise_id = ? AND weight >= ? AND reps >= ?',
      [exerciseId, weight, reps]
    );
    return (row?.count ?? 0) === 0;
  }

  private rowToDomain(row: PersonalRecordRow): PersonalRecord {
    return {
      id: row.id,
      exerciseId: row.exercise_id,
      weight: row.weight,
      reps: row.reps,
      achievedAt: row.achieved_at,
      workoutSessionId: row.workout_session_id,
    };
  }
}
