import { WorkoutExercise } from '../types/workout.types';
import { ExerciseRepository } from '../../../core/database/repositories/ExerciseRepository';
import { SetRepository } from '../../../core/database/repositories/SetRepository';

interface AddExerciseInput {
  workoutId: number;
  exerciseId: number;
  currentPosition: number;
}

export class AddExerciseUseCase {
  constructor(
    private exerciseRepo: ExerciseRepository,
    private setRepo: SetRepository
  ) {}

  execute(input: AddExerciseInput): WorkoutExercise {
    const now = Date.now();
    const we = this.exerciseRepo.addToWorkout({
      workoutId: input.workoutId,
      exerciseId: input.exerciseId,
      position: input.currentPosition,
      createdAt: now,
    });

    // Add one default working set
    const set = this.setRepo.create({
      workoutExerciseId: we.id,
      position: 0,
      setType: 'working',
      isComplete: false,
      createdAt: now,
      updatedAt: now,
    });

    const exercise = this.exerciseRepo.findById(input.exerciseId) ?? undefined;
    return { ...we, sets: [set], exercise };
  }
}
