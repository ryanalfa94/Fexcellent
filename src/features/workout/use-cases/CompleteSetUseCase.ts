import { CompleteSetResult, WorkoutSet } from '../types/workout.types';
import { SetRepository } from '../../../core/database/repositories/SetRepository';
import { PersonalRecordRepository } from '../../../core/database/repositories/PersonalRecordRepository';

interface CompleteSetInput {
  setId: number;
  workoutSessionId: number;
  exerciseId: number;
}

export class CompleteSetUseCase {
  constructor(
    private setRepo: SetRepository,
    private prRepo: PersonalRecordRepository
  ) {}

  execute(input: CompleteSetInput): CompleteSetResult {
    const now = Date.now();
    this.setRepo.markComplete(input.setId);

    const updated = this.setRepo.findById(input.setId);
    if (!updated) throw new Error(`Set ${input.setId} not found after marking complete`);

    let isNewPR = false;
    let personalRecord;

    // Check for PR (only for working sets with weight + reps)
    if (
      updated.setType === 'working' &&
      updated.weight !== undefined &&
      updated.reps !== undefined &&
      updated.weight > 0 &&
      updated.reps > 0
    ) {
      isNewPR = this.prRepo.isNewRecord(input.exerciseId, updated.weight, updated.reps);
      if (isNewPR) {
        personalRecord = this.prRepo.create({
          exerciseId: input.exerciseId,
          weight: updated.weight,
          reps: updated.reps,
          achievedAt: now,
          workoutSessionId: input.workoutSessionId,
        });
      }
    }

    return { set: updated, isNewPR, personalRecord };
  }
}
