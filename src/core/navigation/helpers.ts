import { router } from 'expo-router';

export const navigate = {
  toWorkout: (id: number) => router.push(`/workout/${id}`),
  toActiveWorkout: () => router.push('/workout/active'),
  toExercisePicker: () => router.push('/modals/exercise-picker'),
  toRestTimer: () => router.push('/modals/rest-timer'),
  toFinishWorkout: () => router.replace('/modals/finish-workout'),
  back: () => router.back(),
  toHome: () => router.replace('/'),
};
