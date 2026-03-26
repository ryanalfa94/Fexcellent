import React, { useState } from 'react';
import { FlatList, View, Text, Alert, TextInput, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../../src/core/ui/layout/Screen';
import { useTheme } from '../../src/core/hooks/useTheme';
import { useActiveWorkout } from '../../src/features/workout/hooks/useActiveWorkout';
import { WorkoutHeader } from '../../src/features/workout/components/WorkoutHeader';
import { ExerciseCard } from '../../src/features/workout/components/ExerciseCard';
import { RestTimerWidget } from '../../src/features/timer/components/RestTimerWidget';
import { Button } from '../../src/core/ui/components/Button';
import { EmptyState } from '../../src/core/ui/components/EmptyState';
import { ExerciseRepository } from '../../src/core/database/repositories/ExerciseRepository';

const exerciseRepo = new ExerciseRepository();

export default function ActiveWorkoutScreen() {
  const router = useRouter();
  const { colors, spacing, typography, borderRadius } = useTheme();
  const { activeWorkout, finishWorkout, discardWorkout, updateWorkoutName, updateWorkoutNotes, updateWorkoutType, addExercise, reorderExercise } = useActiveWorkout();
  const [notesFocused, setNotesFocused] = useState(false);

  if (!activeWorkout) {
    return (
      <Screen>
        <EmptyState
          title="No active workout"
          message="Start a workout from the home screen to begin logging."
          ctaLabel="Go Home"
          onCta={() => router.replace('/')}
        />
      </Screen>
    );
  }

  const handleFinish = () => {
    const hasCompletedSets = activeWorkout?.exercises.some((we) =>
      we.sets.some((s) => s.isComplete)
    );
    if (!hasCompletedSets) {
      Alert.alert(
        'No sets completed',
        'Complete at least one set before finishing.',
        [{ text: 'OK' }]
      );
      return;
    }
    const summary = finishWorkout();
    if (summary) {
      router.replace('/modals/finish-workout');
    }
  };

  const handleDiscard = () => {
    discardWorkout();
    router.replace('/');
  };

  const exercises = activeWorkout.exercises;

  const NotesRow = (
    <TouchableOpacity
      activeOpacity={1}
      onPress={() => setNotesFocused(true)}
      style={{
        marginHorizontal: spacing[4],
        marginBottom: spacing[3],
        paddingHorizontal: spacing[3],
        paddingVertical: spacing[2],
        borderRadius: borderRadius.md,
        borderWidth: 1,
        borderColor: notesFocused || activeWorkout.notes ? colors.border : 'transparent',
        backgroundColor: notesFocused || activeWorkout.notes ? colors.surface : 'transparent',
        minHeight: 36,
        justifyContent: 'center',
      }}
    >
      <TextInput
        value={activeWorkout.notes ?? ''}
        onChangeText={updateWorkoutNotes}
        placeholder="Add a note…"
        placeholderTextColor={colors.textTertiary}
        multiline
        onFocus={() => setNotesFocused(true)}
        onBlur={() => setNotesFocused(false)}
        style={[typography.bodySmall, {
          color: colors.textSecondary,
          padding: 0,
          minHeight: 20,
        }]}
      />
    </TouchableOpacity>
  );

  return (
    <Screen style={{ backgroundColor: colors.background }}>
      <WorkoutHeader
        name={activeWorkout.name}
        type={activeWorkout.type}
        startedAt={activeWorkout.startedAt}
        onChangeName={updateWorkoutName}
        onChangeType={updateWorkoutType}
        onFinish={handleFinish}
        onDiscard={handleDiscard}
      />

      <FlatList
        data={exercises}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ paddingTop: spacing[2], paddingHorizontal: 0, paddingBottom: 160 }}
        ListHeaderComponent={NotesRow}
        ListEmptyComponent={
          <EmptyState
            title="No exercises yet"
            message="Add your first exercise to start logging."
          />
        }
        renderItem={({ item, index }) => {
          const exercise = item.exercise ?? exerciseRepo.findById(item.exerciseId);
          const next = exercises[index + 1];
          const isSupersetWithNext =
            item.supersetGroupId != null &&
            item.supersetGroupId === next?.supersetGroupId;

          return (
            <View style={[
              { paddingHorizontal: spacing[4] },
              isSupersetWithNext ? {
                borderWidth: 1,
                borderColor: '#4ECDC4' + '60',
                borderRadius: borderRadius.xl,
                marginBottom: 0,
                overflow: 'hidden',
              } : undefined,
            ]}>
              <ExerciseCard
                workoutExercise={item}
                exerciseName={exercise?.name ?? `Exercise ${item.exerciseId}`}
                nextExerciseId={next?.id}
                isSupersetWithNext={isSupersetWithNext}
                canMoveUp={index > 0}
                canMoveDown={index < exercises.length - 1}
                onMoveUp={() => reorderExercise(item.id, 'up')}
                onMoveDown={() => reorderExercise(item.id, 'down')}
              />
              {isSupersetWithNext && (
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingHorizontal: spacing[4],
                  paddingVertical: spacing[1],
                  backgroundColor: '#4ECDC4' + '15',
                }}>
                  <View style={{ flex: 1, height: 1, backgroundColor: '#4ECDC4' + '40' }} />
                  <Text style={[typography.labelSmall, {
                    color: '#4ECDC4',
                    marginHorizontal: spacing[2],
                    fontSize: 10,
                    fontWeight: '700',
                    letterSpacing: 1,
                  }]}>
                    SUPERSET
                  </Text>
                  <View style={{ flex: 1, height: 1, backgroundColor: '#4ECDC4' + '40' }} />
                </View>
              )}
            </View>
          );
        }}
        ListFooterComponent={
          <View style={{ paddingHorizontal: spacing[4], gap: spacing[2] }}>
            <Button
              label="+ Add Exercise"
              onPress={() => router.push('/modals/exercise-picker')}
              variant="secondary"
              fullWidth
            />
            <TouchableOpacity
              onPress={() => router.push('/modals/plate-calculator')}
              style={{
                paddingVertical: spacing[3],
                borderRadius: borderRadius.md,
                borderWidth: 1,
                borderColor: colors.border,
                alignItems: 'center',
                flexDirection: 'row',
                justifyContent: 'center',
                gap: spacing[2],
              }}
            >
              <Text style={{ fontSize: 14 }}>🏋️</Text>
              <Text style={[typography.labelMedium, { color: colors.textTertiary }]}>Plate Calculator</Text>
            </TouchableOpacity>
          </View>
        }
      />

      <RestTimerWidget />
    </Screen>
  );
}
