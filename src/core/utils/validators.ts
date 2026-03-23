import { z } from 'zod';

export const weightSchema = z.number().min(0).max(9999);
export const repsSchema = z.number().int().min(0).max(9999);
export const rpeSchema = z.number().min(1).max(10);
export const nameSchema = z.string().min(1).max(100);
export const notesSchema = z.string().max(500).optional();

export const workoutSessionSchema = z.object({
  name: nameSchema,
  type: z.enum(['push', 'pull', 'legs', 'upper', 'lower', 'full_body', 'cardio', 'custom']),
  notes: notesSchema,
});

export const setSchema = z.object({
  reps: repsSchema.optional(),
  weight: weightSchema.optional(),
  setType: z.enum(['working', 'warmup', 'drop', 'failure']),
  rpe: rpeSchema.optional(),
  notes: notesSchema,
});

export const exerciseSchema = z.object({
  name: nameSchema,
  muscleGroup: z.string(),
  equipment: z.string(),
  movementType: z.string(),
  isBodyweight: z.boolean(),
});

export const userProfileSchema = z.object({
  displayName: z.string().max(50).optional(),
  bodyweight: z.number().min(20).max(500).optional(),
  weeklyGoal: z.number().int().min(1).max(7),
  defaultRestDuration: z.number().int().min(5).max(600),
});

export type WorkoutFormValues = z.infer<typeof workoutSessionSchema>;
export type SetFormValues = z.infer<typeof setSchema>;
export type ExerciseFormValues = z.infer<typeof exerciseSchema>;
export type UserProfileFormValues = z.infer<typeof userProfileSchema>;
