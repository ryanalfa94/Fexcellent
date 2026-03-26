import { FitnessLevel, FitnessGoal, SessionLength } from '../../features/workout/types/workout.types';

const BASE: Record<FitnessLevel, number> = {
  beginner: 2500,
  intermediate: 5500,
  advanced: 9500,
};

const GOAL_MULT: Record<FitnessGoal, number> = {
  strength: 1.2,
  muscle: 1.0,
  fat_loss: 0.75,
  general_fitness: 0.85,
};

const TIME_MULT: Record<SessionLength, number> = {
  30: 0.55,
  45: 0.75,
  60: 1.0,
  90: 1.35,
};

export function suggestWeeklyVolumeGoal(
  level: FitnessLevel,
  goal: FitnessGoal,
  sessionLength: SessionLength,
  daysPerWeek: number
): number {
  const raw = BASE[level] * GOAL_MULT[goal] * TIME_MULT[sessionLength] * daysPerWeek;
  return Math.round(raw / 500) * 500;
}
