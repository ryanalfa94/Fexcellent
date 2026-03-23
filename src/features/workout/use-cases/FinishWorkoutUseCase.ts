import { WorkoutSession, WorkoutSummary } from '../types/workout.types';
import { WorkoutRepository } from '../../../core/database/repositories/WorkoutRepository';
import { PersonalRecordRepository } from '../../../core/database/repositories/PersonalRecordRepository';
import { calculateWorkoutVolume } from '../../../core/utils/calculations';

export class FinishWorkoutUseCase {
  constructor(
    private workoutRepo: WorkoutRepository,
    private prRepo?: PersonalRecordRepository,
  ) {}

  execute(session: WorkoutSession): WorkoutSummary {
    const now = Date.now();
    const durationSeconds = Math.floor((now - session.startedAt) / 1000);

    if (!session.finishedAt) {
      this.workoutRepo.update(session.id, {
        finishedAt: now,
        durationSeconds,
      });
    }

    const totalSets = session.exercises.reduce(
      (sum, we) => sum + we.sets.filter((s) => s.isComplete).length,
      0
    );
    const totalVolume = calculateWorkoutVolume(session);
    const exerciseCount = session.exercises.length;

    // Query PRs recorded during this session
    const newPRs = this.prRepo
      ? this.prRepo.findBySession(session.id)
      : [];

    return {
      session: { ...session, finishedAt: now, durationSeconds },
      totalSets,
      totalVolume,
      exerciseCount,
      durationSeconds,
      newPRs,
    };
  }
}
