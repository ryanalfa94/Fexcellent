import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '../../src/core/hooks/useTheme';
import { useSettingsStore } from '../../src/core/store';
import { WorkoutSession, WorkoutExercise, WorkoutSet } from '../../src/features/workout/types/workout.types';
import { WorkoutRepository } from '../../src/core/database/repositories/WorkoutRepository';
import { ExerciseRepository } from '../../src/core/database/repositories/ExerciseRepository';
import { SetRepository } from '../../src/core/database/repositories/SetRepository';
import { formatWorkoutDuration } from '../../src/core/utils/formatters';
import { format } from 'date-fns';

const workoutRepo = new WorkoutRepository();
const exerciseRepo = new ExerciseRepository();
const setRepo = new SetRepository();

export default function WorkoutDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, typography, spacing, borderRadius } = useTheme();
  const weightUnit = useSettingsStore((s) => s.weightUnit);
  const router = useRouter();
  const [session, setSession] = useState<WorkoutSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    if (!id) return;
    loadSession(parseInt(id, 10));
  }, [id]);

  const loadSession = (workoutId: number) => {
    const loaded = workoutRepo.findById(workoutId);
    if (!loaded) { setIsLoading(false); return; }
    const workoutExercises = exerciseRepo.findWorkoutExercisesByWorkout(workoutId);
    const fullExercises: WorkoutExercise[] = workoutExercises.map((we) => ({
      ...we,
      sets: setRepo.findByWorkoutExercise(we.id),
      exercise: exerciseRepo.findById(we.exerciseId) ?? undefined,
    }));
    setSession({ ...loaded, exercises: fullExercises });
    setIsLoading(false);
  };

  const handleUpdateSetField = (weId: number, setId: number, field: 'weight' | 'reps', raw: string) => {
    const val = field === 'weight' ? parseFloat(raw) : parseInt(raw, 10);
    if (isNaN(val) || val < 0) return;
    setRepo.update(setId, { [field]: val });
    setSession((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        exercises: prev.exercises.map((we) =>
          we.id !== weId ? we : {
            ...we,
            sets: we.sets.map((s) => s.id !== setId ? s : { ...s, [field]: val }),
          }
        ),
      };
    });
  };

  const handleToggleComplete = (weId: number, set: WorkoutSet) => {
    const now = Date.now();
    const newComplete = !set.isComplete;
    setRepo.update(set.id, { isComplete: newComplete, completedAt: newComplete ? now : undefined });
    setSession((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        exercises: prev.exercises.map((we) =>
          we.id !== weId ? we : {
            ...we,
            sets: we.sets.map((s) =>
              s.id !== set.id ? s : { ...s, isComplete: newComplete, completedAt: newComplete ? now : undefined }
            ),
          }
        ),
      };
    });
  };

  const handleUpdateName = (name: string) => {
    if (!session || !name.trim()) return;
    workoutRepo.update(session.id, { name: name.trim() });
    setSession((prev) => prev ? { ...prev, name: name.trim() } : prev);
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Workout',
      'This workout will be permanently deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete', style: 'destructive',
          onPress: () => { workoutRepo.delete(session!.id); router.back(); },
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={{ padding: spacing[5], gap: spacing[3] }}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ height: 100, borderRadius: 14, backgroundColor: colors.surface }} />
          ))}
        </View>
      </SafeAreaView>
    );
  }

  if (!session) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={{ padding: spacing[5] }}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={[typography.bodyMedium, { color: colors.primary }]}>← Back</Text>
          </TouchableOpacity>
          <Text style={[typography.bodyMedium, { color: colors.textTertiary, marginTop: spacing[8], textAlign: 'center' }]}>
            Workout not found.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const completedSets = session.exercises.reduce((s, we) => s + we.sets.filter((st) => st.isComplete).length, 0);
  const totalVolume = session.exercises.reduce((s, we) =>
    s + we.sets.filter((st) => st.isComplete && st.setType === 'working')
              .reduce((ss, st) => ss + ((st.weight ?? 0) * (st.reps ?? 0)), 0), 0);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={{ paddingHorizontal: spacing[5], paddingTop: spacing[4], paddingBottom: spacing[3] }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing[3] }}>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={[typography.bodyMedium, { color: colors.primary }]}>← Back</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setEditMode((e) => !e)}
              style={{
                paddingHorizontal: spacing[3], paddingVertical: 6,
                borderRadius: borderRadius.md,
                backgroundColor: editMode ? colors.primary : colors.surface,
                borderWidth: 1,
                borderColor: editMode ? colors.primary : colors.border,
              }}
            >
              <Text style={[typography.labelSmall, { color: editMode ? colors.primaryForeground : colors.textSecondary, fontWeight: '700' }]}>
                {editMode ? 'Done' : 'Edit'}
              </Text>
            </TouchableOpacity>
          </View>

          {editMode ? (
            <TextInput
              defaultValue={session.name}
              onEndEditing={(e) => handleUpdateName(e.nativeEvent.text)}
              style={[typography.displaySmall, {
                color: colors.textPrimary, fontWeight: '700', marginBottom: 4,
                borderBottomWidth: 1.5, borderBottomColor: colors.primary, paddingBottom: 2,
              }]}
              returnKeyType="done"
            />
          ) : (
            <Text style={[typography.displaySmall, { color: colors.textPrimary, fontWeight: '700', marginBottom: 4 }]}>
              {session.name}
            </Text>
          )}

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3], flexWrap: 'wrap' }}>
            <Text style={[typography.caption, { color: colors.textTertiary }]}>
              {format(new Date(session.startedAt), 'MMM d, yyyy')}
            </Text>
            {session.durationSeconds != null && session.durationSeconds > 0 && (
              <Text style={[typography.caption, { color: colors.textTertiary }]}>
                {formatWorkoutDuration(session.durationSeconds)}
              </Text>
            )}
          </View>
        </View>

        {/* Stats strip */}
        <View style={{
          marginHorizontal: spacing[5], marginBottom: spacing[4],
          flexDirection: 'row',
          backgroundColor: colors.surface, borderRadius: 14,
          borderWidth: 1, borderColor: colors.border,
        }}>
          {[
            { value: String(session.exercises.length), label: 'Exercises' },
            { value: String(completedSets), label: 'Sets' },
            { value: totalVolume > 0 ? `${Math.round(totalVolume).toLocaleString()} ${weightUnit}` : '—', label: 'Volume' },
          ].map((s, i) => (
            <View
              key={s.label}
              style={{
                flex: 1, alignItems: 'center', paddingVertical: spacing[3],
                borderRightWidth: i < 2 ? 1 : 0, borderRightColor: colors.border,
              }}
            >
              <Text style={[typography.headingSmall, { color: colors.textPrimary, fontWeight: '700' }]}>{s.value}</Text>
              <Text style={[typography.caption, { color: colors.textTertiary }]}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Notes */}
        {session.notes ? (
          <View style={{
            marginHorizontal: spacing[5], marginBottom: spacing[4],
            backgroundColor: colors.surface, borderRadius: 14,
            borderWidth: 1, borderColor: colors.border, padding: spacing[4],
          }}>
            <Text style={[typography.labelSmall, { color: colors.textTertiary, marginBottom: 4 }]}>NOTES</Text>
            <Text style={[typography.bodySmall, { color: colors.textSecondary }]}>{session.notes}</Text>
          </View>
        ) : null}

        {/* Exercise list */}
        <View style={{ paddingHorizontal: spacing[5], gap: spacing[3] }}>
          {session.exercises.map((we) => {
            const name = we.exercise?.name ?? `Exercise ${we.exerciseId}`;
            const completedCount = we.sets.filter((s) => s.isComplete).length;
            return (
              <View
                key={we.id}
                style={{
                  backgroundColor: colors.surface, borderRadius: 14,
                  borderWidth: 1, borderColor: colors.border, overflow: 'hidden',
                }}
              >
                {/* Exercise header */}
                <View style={{
                  paddingHorizontal: spacing[4], paddingVertical: spacing[3],
                  borderBottomWidth: 1, borderBottomColor: colors.border,
                  flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
                }}>
                  <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '600' }]}>
                    {name}
                  </Text>
                  <Text style={[typography.caption, { color: colors.textTertiary }]}>
                    {completedCount}/{we.sets.length} sets
                  </Text>
                </View>

                {/* Set rows */}
                <View style={{ padding: spacing[3] }}>
                  {/* Column headers */}
                  <View style={{ flexDirection: 'row', paddingHorizontal: spacing[2], marginBottom: spacing[1] }}>
                    <View style={{ width: 28 }}>
                      <Text style={[typography.labelSmall, { color: colors.textTertiary }]}>#</Text>
                    </View>
                    <View style={{ flex: 1, alignItems: 'center' }}>
                      <Text style={[typography.labelSmall, { color: colors.textTertiary }]}>{weightUnit.toUpperCase()}</Text>
                    </View>
                    <View style={{ flex: 1, alignItems: 'center' }}>
                      <Text style={[typography.labelSmall, { color: colors.textTertiary }]}>REPS</Text>
                    </View>
                    <View style={{ width: 40 }} />
                  </View>

                  {we.sets.map((set, idx) => (
                    <View
                      key={set.id}
                      style={{
                        flexDirection: 'row', alignItems: 'center',
                        paddingHorizontal: spacing[2], paddingVertical: spacing[1],
                        borderRadius: 8,
                        backgroundColor: set.isComplete ? colors.success + '12' : 'transparent',
                        marginBottom: 2,
                      }}
                    >
                      <View style={{ width: 28 }}>
                        <Text style={[typography.caption, { color: colors.textTertiary }]}>{idx + 1}</Text>
                      </View>

                      {/* Weight */}
                      <View style={{ flex: 1, alignItems: 'center' }}>
                        {editMode ? (
                          <TextInput
                            defaultValue={set.weight != null ? String(set.weight) : ''}
                            keyboardType="decimal-pad"
                            returnKeyType="done"
                            placeholder="—"
                            placeholderTextColor={colors.textTertiary}
                            onEndEditing={(e) => handleUpdateSetField(we.id, set.id, 'weight', e.nativeEvent.text)}
                            style={[typography.bodyMedium, {
                              color: colors.inputText,
                              backgroundColor: colors.inputBackground,
                              borderRadius: borderRadius.sm,
                              paddingHorizontal: spacing[2], paddingVertical: 4,
                              textAlign: 'center', minWidth: 52,
                            }]}
                          />
                        ) : (
                          <Text style={[typography.bodyMedium, { color: set.isComplete ? colors.textPrimary : colors.textTertiary }]}>
                            {set.weight != null ? set.weight : '—'}
                          </Text>
                        )}
                      </View>

                      {/* Reps */}
                      <View style={{ flex: 1, alignItems: 'center' }}>
                        {editMode ? (
                          <TextInput
                            defaultValue={set.reps != null ? String(set.reps) : ''}
                            keyboardType="number-pad"
                            returnKeyType="done"
                            placeholder="—"
                            placeholderTextColor={colors.textTertiary}
                            onEndEditing={(e) => handleUpdateSetField(we.id, set.id, 'reps', e.nativeEvent.text)}
                            style={[typography.bodyMedium, {
                              color: colors.inputText,
                              backgroundColor: colors.inputBackground,
                              borderRadius: borderRadius.sm,
                              paddingHorizontal: spacing[2], paddingVertical: 4,
                              textAlign: 'center', minWidth: 52,
                            }]}
                          />
                        ) : (
                          <Text style={[typography.bodyMedium, { color: set.isComplete ? colors.textPrimary : colors.textTertiary }]}>
                            {set.reps != null ? set.reps : '—'}
                          </Text>
                        )}
                      </View>

                      {/* Complete toggle */}
                      <View style={{ width: 40, alignItems: 'center' }}>
                        {editMode ? (
                          <TouchableOpacity
                            onPress={() => handleToggleComplete(we.id, set)}
                            style={{
                              width: 28, height: 28, borderRadius: borderRadius.sm,
                              backgroundColor: set.isComplete ? colors.success : colors.inputBackground,
                              borderWidth: set.isComplete ? 0 : 1.5,
                              borderColor: colors.border,
                              alignItems: 'center', justifyContent: 'center',
                            }}
                          >
                            {set.isComplete && (
                              <Text style={{ color: '#fff', fontSize: 14, fontWeight: '700' }}>✓</Text>
                            )}
                          </TouchableOpacity>
                        ) : (
                          set.isComplete ? (
                            <Text style={{ color: colors.success, fontSize: 14, fontWeight: '700' }}>✓</Text>
                          ) : null
                        )}
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            );
          })}
        </View>

        {/* Share + Delete */}
        <View style={{ paddingHorizontal: spacing[5], marginTop: spacing[4], gap: spacing[3] }}>
          <TouchableOpacity
            onPress={() => router.push(`/modals/share-workout?id=${session.id}`)}
            style={{
              paddingVertical: spacing[4], borderRadius: 14,
              backgroundColor: colors.primary,
              alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: spacing[2],
            }}
          >
            <Text style={{ fontSize: 16 }}>↑</Text>
            <Text style={{ color: colors.primaryForeground, fontSize: 15, fontWeight: '800', letterSpacing: 0.5 }}>
              Share Workout Card
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleDelete}
            style={{
              paddingVertical: spacing[4], borderRadius: 14,
              borderWidth: 1, borderColor: colors.error + '50', alignItems: 'center',
            }}
          >
            <Text style={[typography.labelMedium, { color: colors.error }]}>Delete Workout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
