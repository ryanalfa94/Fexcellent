import type { MuscleGroup, Equipment, MovementType } from '../../workout/types/workout.types';

export interface ExerciseSeed {
  name: string;
  muscleGroup: MuscleGroup;
  equipment: Equipment;
  movementType: MovementType;
  isBodyweight: boolean;
  isCustom: boolean;
  level?: string;
  force?: string;
  instructions?: string[];
  secondaryMuscles?: string[];
  sourceId?: string;
}
