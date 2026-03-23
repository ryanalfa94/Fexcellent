// Re-export from workout types for convenience
export type {
  Exercise,
  MuscleGroup,
  Equipment,
  MovementType,
} from '../../workout/types/workout.types';

export interface ExerciseFilter {
  muscleGroup?: string;
  equipment?: string;
  query?: string;
  isBodyweight?: boolean;
}
