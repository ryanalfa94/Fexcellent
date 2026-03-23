import { WorkoutSet, WorkoutSession } from '../../features/workout/types/workout.types';

export function calculateSetVolume(set: WorkoutSet, bodyweight?: number): number {
  const weight = set.weight ?? (bodyweight ?? 0);
  const reps = set.reps ?? 0;
  return weight * reps;
}

export function calculateWorkoutVolume(session: WorkoutSession, bodyweight?: number): number {
  return session.exercises.reduce((total, we) => {
    return total + we.sets
      .filter((s) => s.isComplete && s.setType === 'working')
      .reduce((sum, s) => sum + calculateSetVolume(s, bodyweight), 0);
  }, 0);
}

export function calculateOneRepMax(weight: number, reps: number): number {
  if (reps === 1) return weight;
  // Brzycki formula
  return Math.round(weight / (1.0278 - 0.0278 * reps));
}

export function calculateStreak(workoutDatesMs: number[], firstDayOfWeek: 'monday' | 'sunday'): number {
  if (workoutDatesMs.length === 0) return 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const workoutDays = new Set(
    workoutDatesMs.map((ms) => {
      const d = new Date(ms);
      d.setHours(0, 0, 0, 0);
      return d.getTime();
    })
  );

  let streak = 0;
  const cursor = new Date(today);

  // Allow for today or yesterday to start the streak
  if (!workoutDays.has(cursor.getTime())) {
    cursor.setDate(cursor.getDate() - 1);
    if (!workoutDays.has(cursor.getTime())) return 0;
  }

  while (workoutDays.has(cursor.getTime())) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export function calculateWeeklyVolume(
  sessions: WorkoutSession[],
  bodyweight?: number
): number {
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());
  weekStart.setHours(0, 0, 0, 0);

  return sessions
    .filter((s) => s.startedAt >= weekStart.getTime())
    .reduce((total, s) => total + calculateWorkoutVolume(s, bodyweight), 0);
}
