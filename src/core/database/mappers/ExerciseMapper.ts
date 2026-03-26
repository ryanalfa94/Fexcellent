import { ExerciseRow, WorkoutExerciseRow } from '../../types/database.types';
import {
  Exercise,
  WorkoutExercise,
} from '../../../features/workout/types/workout.types';

export class ExerciseMapper {
  static toDomain(row: ExerciseRow): Exercise {
    return {
      id: row.id,
      name: row.name,
      muscleGroup: row.muscle_group as Exercise['muscleGroup'],
      equipment: row.equipment as Exercise['equipment'],
      movementType: row.movement_type as Exercise['movementType'],
      isBodyweight: row.is_bodyweight === 1,
      isCustom: row.is_custom === 1,
      createdAt: row.created_at,
      level: (row.level ?? undefined) as Exercise['level'],
      force: (row.force ?? undefined) as Exercise['force'],
      instructions: row.instructions ? JSON.parse(row.instructions) : undefined,
      secondaryMuscles: row.secondary_muscles ? JSON.parse(row.secondary_muscles) : undefined,
      sourceId: row.source_id ?? undefined,
    };
  }

  static toPersistence(exercise: Omit<Exercise, 'id'>): Omit<ExerciseRow, 'id'> {
    return {
      name: exercise.name,
      muscle_group: exercise.muscleGroup,
      equipment: exercise.equipment,
      movement_type: exercise.movementType,
      is_bodyweight: exercise.isBodyweight ? 1 : 0,
      is_custom: exercise.isCustom ? 1 : 0,
      created_at: exercise.createdAt,
      level: exercise.level ?? null,
      force: exercise.force ?? null,
      instructions: exercise.instructions ? JSON.stringify(exercise.instructions) : null,
      secondary_muscles: exercise.secondaryMuscles ? JSON.stringify(exercise.secondaryMuscles) : null,
      source_id: exercise.sourceId ?? null,
    };
  }

  static workoutExerciseToDomain(row: WorkoutExerciseRow): WorkoutExercise {
    return {
      id: row.id,
      workoutId: row.workout_id,
      exerciseId: row.exercise_id,
      position: row.position,
      notes: row.notes ?? undefined,
      restOverride: row.rest_override ?? undefined,
      supersetGroupId: row.superset_group_id ?? undefined,
      createdAt: row.created_at,
      sets: [],
    };
  }

  static workoutExerciseToPersistence(
    we: Omit<WorkoutExercise, 'id' | 'sets'>
  ): Omit<WorkoutExerciseRow, 'id'> {
    return {
      workout_id: we.workoutId,
      exercise_id: we.exerciseId,
      position: we.position,
      notes: we.notes ?? null,
      rest_override: we.restOverride ?? null,
      superset_group_id: we.supersetGroupId ?? null,
      created_at: we.createdAt,
    };
  }
}
