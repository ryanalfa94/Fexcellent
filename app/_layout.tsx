import React, { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator } from 'react-native';
import {
  useFonts,
  Nunito_400Regular,
  Nunito_500Medium,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
} from '@expo-google-fonts/nunito';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { getDatabase } from '../src/core/database/db';
import { runMigrations } from '../src/core/database/migrations';
import { UserRepository } from '../src/core/database/repositories/UserRepository';
import { ExerciseRepository } from '../src/core/database/repositories/ExerciseRepository';
import { WorkoutRepository } from '../src/core/database/repositories/WorkoutRepository';
import { SetRepository } from '../src/core/database/repositories/SetRepository';
import { useSettingsStore, useStore } from '../src/core/store';
import { exerciseLibrary } from '../src/features/exercises/data/exerciseLibrary';
import { NotificationService } from '../src/core/notifications/NotificationService';
import { WorkoutExercise } from '../src/features/workout/types/workout.types';
// Import background task definition (must be at module scope)
import '../src/features/timer/tasks/TimerBackgroundTask';
import { useTheme } from '../src/core/hooks/useTheme';

function AppContent() {
  const { colors, isDark } = useTheme();
  const onboardingComplete = useSettingsStore((s) => s.onboardingComplete);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    const inOnboarding = segments[0] === 'onboarding';
    if (!onboardingComplete && !inOnboarding) {
      router.replace('/onboarding/welcome');
    }
  }, [onboardingComplete, segments, router]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="workout/active" />
        <Stack.Screen name="workout/[id]" />
        <Stack.Screen
          name="modals/exercise-picker"
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen
          name="modals/rest-timer"
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen
          name="modals/finish-workout"
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen
          name="modals/create-routine"
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen
          name="modals/edit-routine"
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen
          name="modals/share-workout"
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen
          name="modals/exercise-detail"
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen
          name="modals/plate-calculator"
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen
          name="onboarding/welcome"
          options={{ animation: 'none' }}
        />
        <Stack.Screen name="onboarding/privacy" />
        <Stack.Screen name="onboarding/units" />
        <Stack.Screen name="onboarding/profile-setup" />
        <Stack.Screen name="onboarding/goals" />
        <Stack.Screen name="onboarding/volume-goal" />
        <Stack.Screen name="onboarding/timer-default" />
      </Stack>
    </View>
  );
}

export default function RootLayout() {
  const [isReady, setIsReady] = useState(false);
  const loadSettings = useSettingsStore((s) => s.loadSettings);
  const [fontsLoaded] = useFonts({
    Nunito_400Regular,
    Nunito_500Medium,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
  });

  useEffect(() => {
    async function init() {
      try {
        const db = getDatabase();
        runMigrations(db);

        // Seed default exercises
        const exerciseRepo = new ExerciseRepository();
        exerciseRepo.seedMany(
          exerciseLibrary.map((e) => ({ ...e, createdAt: Date.now() }))
        );

        // Load user settings into Zustand
        const userRepo = new UserRepository();
        const user = userRepo.getOrCreate();
        loadSettings({
          weightUnit: user.weightUnit,
          distanceUnit: user.distanceUnit,
          weeklyGoal: user.weeklyGoal,
          defaultRestDuration: user.defaultRestDuration,
          autoStartTimer: user.autoStartTimer,
          hapticsEnabled: user.hapticsEnabled,
          darkMode: user.darkMode,
          firstDayOfWeek: user.firstDayOfWeek,
          onboardingComplete: user.onboardingComplete,
          fitnessLevel: user.fitnessLevel ?? null,
          fitnessGoal: user.fitnessGoal ?? null,
          sessionLength: user.sessionLength ?? null,
          weeklyVolumeGoal: user.weeklyVolumeGoal ?? 10000,
        });

        // Recover active workout if the app was killed mid-session
        const workoutRepo = new WorkoutRepository();
        const setRepo = new SetRepository();
        const activeInDb = workoutRepo.findActive();
        if (activeInDb) {
          const workoutExercises = exerciseRepo.findWorkoutExercisesByWorkout(activeInDb.id);
          const fullExercises: WorkoutExercise[] = workoutExercises.map((we) => ({
            ...we,
            sets: setRepo.findByWorkoutExercise(we.id),
            exercise: exerciseRepo.findById(we.exerciseId) ?? undefined,
          }));
          useStore.getState().setActiveWorkout({ ...activeInDb, exercises: fullExercises });
        }

        try {
          await NotificationService.requestPermissions();
        } catch (_) {}

        setIsReady(true);
      } catch (e) {
        console.error('Init error:', e);
        setIsReady(true);
      }
    }
    init();
  }, [loadSettings]);

  if (!isReady || !fontsLoaded) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <AppContent />
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}
