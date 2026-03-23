import { SetRow } from '../../types/database.types';
import { WorkoutSet } from '../../../features/workout/types/workout.types';

export class SetMapper {
  static toDomain(row: SetRow): WorkoutSet {
    return {
      id: row.id,
      workoutExerciseId: row.workout_exercise_id,
      position: row.position,
      reps: row.reps ?? undefined,
      weight: row.weight ?? undefined,
      setType: row.set_type as WorkoutSet['setType'],
      rpe: row.rpe ?? undefined,
      notes: row.notes ?? undefined,
      isComplete: row.is_complete === 1,
      completedAt: row.completed_at ?? undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  static toPersistence(set: Omit<WorkoutSet, 'id'>): Omit<SetRow, 'id'> {
    return {
      workout_exercise_id: set.workoutExerciseId,
      position: set.position,
      reps: set.reps ?? null,
      weight: set.weight ?? null,
      set_type: set.setType,
      rpe: set.rpe ?? null,
      notes: set.notes ?? null,
      is_complete: set.isComplete ? 1 : 0,
      completed_at: set.completedAt ?? null,
      created_at: set.createdAt,
      updated_at: set.updatedAt,
    };
  }
}
