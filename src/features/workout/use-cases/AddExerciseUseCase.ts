import { WorkoutExercise } from '../types/workout.types';
import { ExerciseRepository } from '../../../core/database/repositories/ExerciseRepository';
import { SetRepository } from '../../../core/database/repositories/SetRepository';
import { getDatabase } from '../../../core/database/db';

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

    // Carry over notes + last set's weight/reps from the most recent session
    let lastNotes: string | undefined;
    let lastWeight: number | undefined;
    let lastReps: number | undefined;
    try {
      const db = getDatabase();
      const lastWe = db.getFirstSync<{ notes: string | null }>(
        `SELECT we.notes FROM workout_exercises we
         JOIN workout_sessions ws ON ws.id = we.workout_id
         WHERE we.exercise_id = ? AND ws.finished_at IS NOT NULL AND ws.id != ?
         ORDER BY ws.started_at DESC LIMIT 1`,
        [input.exerciseId, input.workoutId]
      );
      if (lastWe?.notes) lastNotes = lastWe.notes;

      const lastSet = db.getFirstSync<{ weight: number | null; reps: number | null }>(
        `SELECT s.weight, s.reps FROM sets s
         JOIN workout_exercises we ON we.id = s.workout_exercise_id
         JOIN workout_sessions ws ON ws.id = we.workout_id
         WHERE we.exercise_id = ? AND ws.finished_at IS NOT NULL AND s.is_complete = 1
         ORDER BY ws.started_at DESC, s.position ASC LIMIT 1`,
        [input.exerciseId]
      );
      if (lastSet) {
        lastWeight = lastSet.weight ?? undefined;
        lastReps = lastSet.reps ?? undefined;
      }
    } catch { /* no history */ }

    const we = this.exerciseRepo.addToWorkout({
      workoutId: input.workoutId,
      exerciseId: input.exerciseId,
      position: input.currentPosition,
      notes: lastNotes,
      createdAt: now,
    });

    // Add one default working set pre-filled with last session's values
    const set = this.setRepo.create({
      workoutExerciseId: we.id,
      position: 0,
      reps: lastReps,
      weight: lastWeight,
      setType: 'working',
      isComplete: false,
      createdAt: now,
      updatedAt: now,
    });

    const exercise = this.exerciseRepo.findById(input.exerciseId) ?? undefined;
    return { ...we, sets: [set], exercise };
  }
}
