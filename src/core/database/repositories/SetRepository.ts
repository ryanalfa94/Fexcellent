import { getDatabase } from '../db';
import { SetRow } from '../../types/database.types';
import { SetMapper } from '../mappers/SetMapper';
import { WorkoutSet } from '../../../features/workout/types/workout.types';

export class SetRepository {
  private get db() {
    return getDatabase();
  }

  create(data: Omit<WorkoutSet, 'id'>): WorkoutSet {
    const row = SetMapper.toPersistence(data);
    const result = this.db.runSync(
      `INSERT INTO sets
        (workout_exercise_id, position, reps, weight, set_type, rpe, notes, is_complete, completed_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        row.workout_exercise_id,
        row.position,
        row.reps,
        row.weight,
        row.set_type,
        row.rpe,
        row.notes,
        row.is_complete,
        row.completed_at,
        row.created_at,
        row.updated_at,
      ]
    );
    return { ...data, id: result.lastInsertRowId };
  }

  findById(id: number): WorkoutSet | null {
    const row = this.db.getFirstSync<SetRow>(
      'SELECT * FROM sets WHERE id = ?',
      [id]
    );
    return row ? SetMapper.toDomain(row) : null;
  }

  findByWorkoutExercise(workoutExerciseId: number): WorkoutSet[] {
    const rows = this.db.getAllSync<SetRow>(
      'SELECT * FROM sets WHERE workout_exercise_id = ? ORDER BY position ASC',
      [workoutExerciseId]
    );
    return rows.map(SetMapper.toDomain);
  }

  update(id: number, updates: Partial<Omit<WorkoutSet, 'id' | 'workoutExerciseId'>>): void {
    const now = Date.now();
    const fields: string[] = [];
    const values: (string | number | null)[] = [];

    if (updates.position !== undefined) { fields.push('position = ?'); values.push(updates.position); }
    if (updates.reps !== undefined) { fields.push('reps = ?'); values.push(updates.reps ?? null); }
    if (updates.weight !== undefined) { fields.push('weight = ?'); values.push(updates.weight ?? null); }
    if (updates.setType !== undefined) { fields.push('set_type = ?'); values.push(updates.setType); }
    if (updates.rpe !== undefined) { fields.push('rpe = ?'); values.push(updates.rpe ?? null); }
    if (updates.notes !== undefined) { fields.push('notes = ?'); values.push(updates.notes ?? null); }
    if (updates.isComplete !== undefined) { fields.push('is_complete = ?'); values.push(updates.isComplete ? 1 : 0); }
    if (updates.completedAt !== undefined) { fields.push('completed_at = ?'); values.push(updates.completedAt ?? null); }

    fields.push('updated_at = ?');
    values.push(now);
    values.push(id);

    if (fields.length === 0) return;

    this.db.runSync(
      `UPDATE sets SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
  }

  markComplete(id: number): void {
    const now = Date.now();
    this.db.runSync(
      'UPDATE sets SET is_complete = 1, completed_at = ?, updated_at = ? WHERE id = ?',
      [now, now, id]
    );
  }

  markIncomplete(id: number): void {
    const now = Date.now();
    this.db.runSync(
      'UPDATE sets SET is_complete = 0, completed_at = NULL, updated_at = ? WHERE id = ?',
      [now, id]
    );
  }

  delete(id: number): void {
    this.db.runSync('DELETE FROM sets WHERE id = ?', [id]);
  }

  getNextPosition(workoutExerciseId: number): number {
    const result = this.db.getFirstSync<{ max_pos: number | null }>(
      'SELECT MAX(position) as max_pos FROM sets WHERE workout_exercise_id = ?',
      [workoutExerciseId]
    );
    return (result?.max_pos ?? -1) + 1;
  }
}
