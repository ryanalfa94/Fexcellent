import { Exercise } from '../../workout/types/workout.types';

type ExerciseSeed = Omit<Exercise, 'id' | 'createdAt'>;

export const defaultExercises: ExerciseSeed[] = [
  // Barbell
  { name: 'Barbell Squat', muscleGroup: 'legs', equipment: 'barbell', movementType: 'compound', isBodyweight: false, isCustom: false },
  { name: 'Bench Press', muscleGroup: 'chest', equipment: 'barbell', movementType: 'compound', isBodyweight: false, isCustom: false },
  { name: 'Deadlift', muscleGroup: 'back', equipment: 'barbell', movementType: 'compound', isBodyweight: false, isCustom: false },
  { name: 'Overhead Press', muscleGroup: 'shoulders', equipment: 'barbell', movementType: 'compound', isBodyweight: false, isCustom: false },
  { name: 'Barbell Row', muscleGroup: 'back', equipment: 'barbell', movementType: 'compound', isBodyweight: false, isCustom: false },
  { name: 'Romanian Deadlift', muscleGroup: 'legs', equipment: 'barbell', movementType: 'compound', isBodyweight: false, isCustom: false },
  { name: 'Hip Thrust', muscleGroup: 'glutes', equipment: 'barbell', movementType: 'compound', isBodyweight: false, isCustom: false },
  // Dumbbell
  { name: 'Dumbbell Press', muscleGroup: 'chest', equipment: 'dumbbell', movementType: 'compound', isBodyweight: false, isCustom: false },
  { name: 'Lateral Raise', muscleGroup: 'shoulders', equipment: 'dumbbell', movementType: 'isolation', isBodyweight: false, isCustom: false },
  { name: 'Dumbbell Row', muscleGroup: 'back', equipment: 'dumbbell', movementType: 'compound', isBodyweight: false, isCustom: false },
  { name: 'Goblet Squat', muscleGroup: 'legs', equipment: 'dumbbell', movementType: 'compound', isBodyweight: false, isCustom: false },
  { name: 'Lunge', muscleGroup: 'legs', equipment: 'dumbbell', movementType: 'compound', isBodyweight: false, isCustom: false },
  { name: 'Dumbbell Curl', muscleGroup: 'biceps', equipment: 'dumbbell', movementType: 'isolation', isBodyweight: false, isCustom: false },
  { name: 'Tricep Extension', muscleGroup: 'triceps', equipment: 'dumbbell', movementType: 'isolation', isBodyweight: false, isCustom: false },
  // Bodyweight
  { name: 'Pull-up', muscleGroup: 'back', equipment: 'bodyweight', movementType: 'compound', isBodyweight: true, isCustom: false },
  { name: 'Chin-up', muscleGroup: 'biceps', equipment: 'bodyweight', movementType: 'compound', isBodyweight: true, isCustom: false },
  { name: 'Push-up', muscleGroup: 'chest', equipment: 'bodyweight', movementType: 'compound', isBodyweight: true, isCustom: false },
  { name: 'Dip', muscleGroup: 'triceps', equipment: 'bodyweight', movementType: 'compound', isBodyweight: true, isCustom: false },
  { name: 'Plank', muscleGroup: 'core', equipment: 'bodyweight', movementType: 'other', isBodyweight: true, isCustom: false },
  { name: 'Sit-up', muscleGroup: 'core', equipment: 'bodyweight', movementType: 'isolation', isBodyweight: true, isCustom: false },
  { name: 'Box Jump', muscleGroup: 'legs', equipment: 'bodyweight', movementType: 'compound', isBodyweight: true, isCustom: false },
  // Machine
  { name: 'Leg Press', muscleGroup: 'legs', equipment: 'machine', movementType: 'compound', isBodyweight: false, isCustom: false },
  { name: 'Leg Curl', muscleGroup: 'legs', equipment: 'machine', movementType: 'isolation', isBodyweight: false, isCustom: false },
  { name: 'Leg Extension', muscleGroup: 'legs', equipment: 'machine', movementType: 'isolation', isBodyweight: false, isCustom: false },
  { name: 'Chest Fly', muscleGroup: 'chest', equipment: 'machine', movementType: 'isolation', isBodyweight: false, isCustom: false },
  { name: 'Lat Pulldown', muscleGroup: 'back', equipment: 'cable', movementType: 'compound', isBodyweight: false, isCustom: false },
  { name: 'Cable Row', muscleGroup: 'back', equipment: 'cable', movementType: 'compound', isBodyweight: false, isCustom: false },
  { name: 'Face Pull', muscleGroup: 'shoulders', equipment: 'cable', movementType: 'isolation', isBodyweight: false, isCustom: false },
  // Cardio
  { name: 'Treadmill', muscleGroup: 'cardio', equipment: 'cardio', movementType: 'cardio', isBodyweight: false, isCustom: false },
  { name: 'Bike', muscleGroup: 'cardio', equipment: 'cardio', movementType: 'cardio', isBodyweight: false, isCustom: false },
  { name: 'Rowing Machine', muscleGroup: 'cardio', equipment: 'cardio', movementType: 'cardio', isBodyweight: false, isCustom: false },
  { name: 'Jump Rope', muscleGroup: 'cardio', equipment: 'bodyweight', movementType: 'cardio', isBodyweight: false, isCustom: false },
];
