import { WorkoutSession } from '../types/workout.types';
import { WorkoutRepository } from '../../../core/database/repositories/WorkoutRepository';
import { ExerciseRepository } from '../../../core/database/repositories/ExerciseRepository';
import { SetRepository } from '../../../core/database/repositories/SetRepository';
import { format } from 'date-fns';

export class DuplicateWorkoutUseCase {
  constructor(
    private workoutRepo: WorkoutRepository,
    private exerciseRepo: ExerciseRepository,
    private setRepo: SetRepository
  ) {}

  execute(sourceSession: WorkoutSession): WorkoutSession {
    const now = Date.now();
    const dayName = format(new Date(now), 'EEEE');

    const newSession = this.workoutRepo.create({
      name: `${dayName} Workout`,
      type: sourceSession.type,
      startedAt: now,
      createdAt: now,
      updatedAt: now,
    });

    const workoutExercises = [];

    for (const we of sourceSession.exercises) {
      const newWe = this.exerciseRepo.addToWorkout({
        workoutId: newSession.id,
        exerciseId: we.exerciseId,
        position: we.position,
        notes: we.notes,
        restOverride: we.restOverride,
        createdAt: now,
      });

      const sets = [];
      for (const s of we.sets) {
        const newSet = this.setRepo.create({
          workoutExerciseId: newWe.id,
          position: s.position,
          reps: s.reps,
          weight: s.weight,
          setType: s.setType,
          rpe: s.rpe,
          isComplete: false,
          createdAt: now,
          updatedAt: now,
        });
        sets.push(newSet);
      }
      workoutExercises.push({ ...newWe, sets, exercise: we.exercise });
    }

    return { ...newSession, exercises: workoutExercises };
  }
}
