import { getDatabase } from '../db';
import { ExerciseRow, WorkoutExerciseRow } from '../../types/database.types';
import { ExerciseMapper } from '../mappers/ExerciseMapper';
import { Exercise, WorkoutExercise } from '../../../features/workout/types/workout.types';

export class ExerciseRepository {
  private get db() {
    return getDatabase();
  }

  // --- Library exercises ---

  create(data: Omit<Exercise, 'id'>): Exercise {
    const row = ExerciseMapper.toPersistence(data);
    const result = this.db.runSync(
      `INSERT INTO exercises
         (name, muscle_group, equipment, movement_type, is_bodyweight, is_custom, created_at,
          level, force, instructions, secondary_muscles, source_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        row.name, row.muscle_group, row.equipment, row.movement_type,
        row.is_bodyweight, row.is_custom, row.created_at,
        row.level, row.force, row.instructions, row.secondary_muscles, row.source_id,
      ]
    );
    return { ...data, id: result.lastInsertRowId };
  }

  findById(id: number): Exercise | null {
    const row = this.db.getFirstSync<ExerciseRow>(
      'SELECT * FROM exercises WHERE id = ?',
      [id]
    );
    return row ? ExerciseMapper.toDomain(row) : null;
  }

  findAll(): Exercise[] {
    const rows = this.db.getAllSync<ExerciseRow>(
      'SELECT * FROM exercises ORDER BY name ASC'
    );
    return rows.map(ExerciseMapper.toDomain);
  }

  findByMuscleGroup(muscleGroup: string): Exercise[] {
    const rows = this.db.getAllSync<ExerciseRow>(
      'SELECT * FROM exercises WHERE muscle_group = ? ORDER BY name ASC',
      [muscleGroup]
    );
    return rows.map(ExerciseMapper.toDomain);
  }

  search(query: string): Exercise[] {
    const rows = this.db.getAllSync<ExerciseRow>(
      "SELECT * FROM exercises WHERE name LIKE ? ORDER BY name ASC",
      [`%${query}%`]
    );
    return rows.map(ExerciseMapper.toDomain);
  }

  update(id: number, updates: Partial<Omit<Exercise, 'id'>>): void {
    const fields: string[] = [];
    const values: (string | number)[] = [];

    if (updates.name !== undefined) { fields.push('name = ?'); values.push(updates.name); }
    if (updates.muscleGroup !== undefined) { fields.push('muscle_group = ?'); values.push(updates.muscleGroup); }
    if (updates.equipment !== undefined) { fields.push('equipment = ?'); values.push(updates.equipment); }
    if (updates.movementType !== undefined) { fields.push('movement_type = ?'); values.push(updates.movementType); }
    if (updates.isBodyweight !== undefined) { fields.push('is_bodyweight = ?'); values.push(updates.isBodyweight ? 1 : 0); }

    if (fields.length === 0) return;
    values.push(id);

    this.db.runSync(
      `UPDATE exercises SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
  }

  delete(id: number): void {
    this.db.runSync('DELETE FROM exercises WHERE id = ?', [id]);
  }

  countByExerciseId(exerciseId: number): number {
    const result = this.db.getFirstSync<{ count: number }>(
      `SELECT COUNT(*) as count FROM workout_exercises WHERE exercise_id = ?`,
      [exerciseId]
    );
    return result?.count ?? 0;
  }

  // --- Workout exercises (junction table) ---

  addToWorkout(data: Omit<WorkoutExercise, 'id' | 'sets'>): WorkoutExercise {
    const row = ExerciseMapper.workoutExerciseToPersistence(data);
    const result = this.db.runSync(
      `INSERT INTO workout_exercises (workout_id, exercise_id, position, notes, rest_override, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        row.workout_id,
        row.exercise_id,
        row.position,
        row.notes,
        row.rest_override,
        row.created_at,
      ]
    );
    return { ...data, id: result.lastInsertRowId, sets: [] };
  }

  findWorkoutExercisesByWorkout(workoutId: number): WorkoutExercise[] {
    const rows = this.db.getAllSync<WorkoutExerciseRow>(
      'SELECT * FROM workout_exercises WHERE workout_id = ? ORDER BY position ASC',
      [workoutId]
    );
    return rows.map(ExerciseMapper.workoutExerciseToDomain);
  }

  updateWorkoutExercise(
    id: number,
    updates: Partial<Pick<WorkoutExercise, 'position' | 'notes' | 'restOverride' | 'supersetGroupId'>>
  ): void {
    const fields: string[] = [];
    const values: (string | number | null)[] = [];

    if (updates.position !== undefined) { fields.push('position = ?'); values.push(updates.position); }
    if (updates.notes !== undefined) { fields.push('notes = ?'); values.push(updates.notes ?? null); }
    if (updates.restOverride !== undefined) { fields.push('rest_override = ?'); values.push(updates.restOverride ?? null); }
    if (updates.supersetGroupId !== undefined) { fields.push('superset_group_id = ?'); values.push(updates.supersetGroupId ?? null); }

    if (fields.length === 0) return;
    values.push(id);

    this.db.runSync(
      `UPDATE workout_exercises SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
  }

  removeFromWorkout(workoutExerciseId: number): void {
    this.db.runSync('DELETE FROM workout_exercises WHERE id = ?', [workoutExerciseId]);
  }

  seedMany(exercises: Omit<Exercise, 'id'>[]): void {
    // Only seed if table is empty
    const existing = this.db.getFirstSync<{ count: number }>(
      'SELECT COUNT(*) as count FROM exercises WHERE is_custom = 0'
    );
    if (existing && existing.count > 0) return;

    for (const exercise of exercises) {
      this.create(exercise);
    }
  }
}
