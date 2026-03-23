import { FinishWorkoutUseCase } from '../use-cases/FinishWorkoutUseCase';
import { WorkoutSession } from '../types/workout.types';

const now = Date.now();

function makeSession(overrides: Partial<WorkoutSession> = {}): WorkoutSession {
  return {
    id: 1,
    name: 'Test Workout',
    type: 'push',
    startedAt: now - 3600_000, // started 1 hour ago
    createdAt: now - 3600_000,
    updatedAt: now,
    exercises: [
      {
        id: 10,
        workoutId: 1,
        exerciseId: 5,
        position: 0,
        createdAt: now,
        sets: [
          {
            id: 100,
            workoutExerciseId: 10,
            position: 0,
            reps: 8,
            weight: 100,
            setType: 'working',
            isComplete: true,
            completedAt: now,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 101,
            workoutExerciseId: 10,
            position: 1,
            reps: 8,
            weight: 100,
            setType: 'working',
            isComplete: false,
            createdAt: now,
            updatedAt: now,
          },
        ],
      },
    ],
    ...overrides,
  };
}

describe('FinishWorkoutUseCase', () => {
  it('marks the session finished and returns summary', () => {
    const workoutRepo = {
      update: jest.fn(),
    };

    const useCase = new FinishWorkoutUseCase(workoutRepo as never);
    const session = makeSession();
    const summary = useCase.execute(session);

    expect(workoutRepo.update).toHaveBeenCalledWith(
      1,
      expect.objectContaining({
        finishedAt: expect.any(Number),
        durationSeconds: expect.any(Number),
      })
    );

    expect(summary.totalSets).toBe(1); // only complete sets
    expect(summary.exerciseCount).toBe(1);
    expect(summary.durationSeconds).toBeGreaterThan(0);
  });

  it('does not update already-finished session', () => {
    const workoutRepo = { update: jest.fn() };
    const useCase = new FinishWorkoutUseCase(workoutRepo as never);
    const session = makeSession({ finishedAt: now - 100 });
    useCase.execute(session);
    expect(workoutRepo.update).not.toHaveBeenCalled();
  });
});
