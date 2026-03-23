import { StateCreator } from 'zustand';
import { WorkoutSession, WorkoutExercise, WorkoutSet } from '../../features/workout/types/workout.types';

export interface ActiveWorkoutSlice {
  activeWorkout: WorkoutSession | null;
  setActiveWorkout: (workout: WorkoutSession | null) => void;
  updateActiveWorkout: (updates: Partial<WorkoutSession>) => void;
  addExerciseToActive: (exercise: WorkoutExercise) => void;
  removeExerciseFromActive: (workoutExerciseId: number) => void;
  updateExerciseInActive: (workoutExerciseId: number, updates: Partial<WorkoutExercise>) => void;
  addSetToActive: (workoutExerciseId: number, set: WorkoutSet) => void;
  updateSetInActive: (workoutExerciseId: number, setId: number, updates: Partial<WorkoutSet>) => void;
  removeSetFromActive: (workoutExerciseId: number, setId: number) => void;
  clearActiveWorkout: () => void;
}

export const createActiveWorkoutSlice: StateCreator<ActiveWorkoutSlice> = (set) => ({
  activeWorkout: null,

  setActiveWorkout: (workout) => set({ activeWorkout: workout }),

  updateActiveWorkout: (updates) =>
    set((state) => ({
      activeWorkout: state.activeWorkout
        ? { ...state.activeWorkout, ...updates }
        : null,
    })),

  addExerciseToActive: (exercise) =>
    set((state) => ({
      activeWorkout: state.activeWorkout
        ? {
            ...state.activeWorkout,
            exercises: [...state.activeWorkout.exercises, exercise],
          }
        : null,
    })),

  removeExerciseFromActive: (workoutExerciseId) =>
    set((state) => ({
      activeWorkout: state.activeWorkout
        ? {
            ...state.activeWorkout,
            exercises: state.activeWorkout.exercises.filter(
              (e) => e.id !== workoutExerciseId
            ),
          }
        : null,
    })),

  updateExerciseInActive: (workoutExerciseId, updates) =>
    set((state) => ({
      activeWorkout: state.activeWorkout
        ? {
            ...state.activeWorkout,
            exercises: state.activeWorkout.exercises.map((e) =>
              e.id === workoutExerciseId ? { ...e, ...updates } : e
            ),
          }
        : null,
    })),

  addSetToActive: (workoutExerciseId, set_) =>
    set((state) => ({
      activeWorkout: state.activeWorkout
        ? {
            ...state.activeWorkout,
            exercises: state.activeWorkout.exercises.map((e) =>
              e.id === workoutExerciseId
                ? { ...e, sets: [...e.sets, set_] }
                : e
            ),
          }
        : null,
    })),

  updateSetInActive: (workoutExerciseId, setId, updates) =>
    set((state) => ({
      activeWorkout: state.activeWorkout
        ? {
            ...state.activeWorkout,
            exercises: state.activeWorkout.exercises.map((e) =>
              e.id === workoutExerciseId
                ? {
                    ...e,
                    sets: e.sets.map((s) =>
                      s.id === setId ? { ...s, ...updates } : s
                    ),
                  }
                : e
            ),
          }
        : null,
    })),

  removeSetFromActive: (workoutExerciseId, setId) =>
    set((state) => ({
      activeWorkout: state.activeWorkout
        ? {
            ...state.activeWorkout,
            exercises: state.activeWorkout.exercises.map((e) =>
              e.id === workoutExerciseId
                ? { ...e, sets: e.sets.filter((s) => s.id !== setId) }
                : e
            ),
          }
        : null,
    })),

  clearActiveWorkout: () => set({ activeWorkout: null }),
});
