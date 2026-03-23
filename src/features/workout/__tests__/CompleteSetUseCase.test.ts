import { CompleteSetUseCase } from '../use-cases/CompleteSetUseCase';
import { WorkoutSet } from '../types/workout.types';
import { PersonalRecord } from '../types/workout.types';

// Pure unit test — no SQLite needed, mock repositories
const now = Date.now();

function makeSet(overrides: Partial<WorkoutSet> = {}): WorkoutSet {
  return {
    id: 1,
    workoutExerciseId: 10,
    position: 0,
    reps: 8,
    weight: 100,
    setType: 'working',
    isComplete: false,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

describe('CompleteSetUseCase', () => {
  it('marks the set complete and returns result', () => {
    const completedSet = makeSet({ isComplete: true, completedAt: now });

    const setRepo = {
      markComplete: jest.fn(),
      findById: jest.fn().mockReturnValue(completedSet),
    };
    const prRepo = {
      isNewRecord: jest.fn().mockReturnValue(false),
      create: jest.fn(),
    };

    const useCase = new CompleteSetUseCase(setRepo as never, prRepo as never);
    const result = useCase.execute({ setId: 1, workoutSessionId: 99, exerciseId: 5 });

    expect(setRepo.markComplete).toHaveBeenCalledWith(1);
    expect(result.set.isComplete).toBe(true);
    expect(result.isNewPR).toBe(false);
  });

  it('detects a new personal record', () => {
    const completedSet = makeSet({ isComplete: true, completedAt: now, weight: 150, reps: 5 });
    const pr: PersonalRecord = {
      id: 1,
      exerciseId: 5,
      weight: 150,
      reps: 5,
      achievedAt: now,
      workoutSessionId: 99,
    };

    const setRepo = {
      markComplete: jest.fn(),
      findById: jest.fn().mockReturnValue(completedSet),
    };
    const prRepo = {
      isNewRecord: jest.fn().mockReturnValue(true),
      create: jest.fn().mockReturnValue(pr),
    };

    const useCase = new CompleteSetUseCase(setRepo as never, prRepo as never);
    const result = useCase.execute({ setId: 1, workoutSessionId: 99, exerciseId: 5 });

    expect(result.isNewPR).toBe(true);
    expect(result.personalRecord).toEqual(pr);
    expect(prRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({ exerciseId: 5, weight: 150, reps: 5 })
    );
  });

  it('does not check PR for warmup sets', () => {
    const completedSet = makeSet({ isComplete: true, setType: 'warmup', weight: 60, reps: 12, completedAt: now });

    const setRepo = {
      markComplete: jest.fn(),
      findById: jest.fn().mockReturnValue(completedSet),
    };
    const prRepo = {
      isNewRecord: jest.fn(),
      create: jest.fn(),
    };

    const useCase = new CompleteSetUseCase(setRepo as never, prRepo as never);
    const result = useCase.execute({ setId: 1, workoutSessionId: 99, exerciseId: 5 });

    expect(prRepo.isNewRecord).not.toHaveBeenCalled();
    expect(result.isNewPR).toBe(false);
  });
});
