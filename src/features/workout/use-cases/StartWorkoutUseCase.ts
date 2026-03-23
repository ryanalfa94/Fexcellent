import { WorkoutSession, WorkoutType } from '../types/workout.types';
import { WorkoutRepository } from '../../../core/database/repositories/WorkoutRepository';
import { ExerciseRepository } from '../../../core/database/repositories/ExerciseRepository';
import { TemplateRepository } from '../../../core/database/repositories/TemplateRepository';
import { SetRepository } from '../../../core/database/repositories/SetRepository';
import { format } from 'date-fns';

interface StartWorkoutInput {
  name?: string;
  type?: WorkoutType;
  templateId?: number;
}

export class StartWorkoutUseCase {
  constructor(
    private workoutRepo: WorkoutRepository,
    private exerciseRepo: ExerciseRepository,
    private templateRepo: TemplateRepository,
    private setRepo: SetRepository
  ) {}

  execute(input: StartWorkoutInput = {}): WorkoutSession {
    const now = Date.now();
    const dayName = format(new Date(now), 'EEEE');
    const name = input.name ?? `${dayName} Workout`;

    const session = this.workoutRepo.create({
      name,
      type: input.type ?? 'custom',
      startedAt: now,
      finishedAt: undefined,
      notes: undefined,
      durationSeconds: undefined,
      templateId: input.templateId,
      createdAt: now,
      updatedAt: now,
    });

    if (!input.templateId) return { ...session, exercises: [] };

    // Pre-fill from template
    const templateExercises = this.templateRepo.findExercisesByTemplate(input.templateId);
    const workoutExercises = [];

    for (const te of templateExercises) {
      const we = this.exerciseRepo.addToWorkout({
        workoutId: session.id,
        exerciseId: te.exerciseId,
        position: te.position,
        createdAt: now,
      });

      const sets = [];
      for (let i = 0; i < te.defaultSets; i++) {
        const set = this.setRepo.create({
          workoutExerciseId: we.id,
          position: i,
          reps: te.defaultReps,
          weight: te.defaultWeight,
          setType: 'working',
          isComplete: false,
          createdAt: now,
          updatedAt: now,
        });
        sets.push(set);
      }
      workoutExercises.push({ ...we, sets });
    }

    // Update template usage stats
    this.templateRepo.update(input.templateId, {
      lastUsedAt: now,
      useCount: (this.templateRepo.findById(input.templateId)?.useCount ?? 0) + 1,
    });

    return { ...session, exercises: workoutExercises };
  }
}
