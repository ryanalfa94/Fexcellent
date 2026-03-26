import React, { useState, useEffect, useMemo } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  Alert, KeyboardAvoidingView, Platform, FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '../../src/core/hooks/useTheme';
import { Exercise } from '../../src/features/workout/types/workout.types';
import { ExerciseRepository } from '../../src/core/database/repositories/ExerciseRepository';
import { TemplateRepository } from '../../src/core/database/repositories/TemplateRepository';
import { ms } from '../../src/core/utils/responsive';

const exerciseRepo = new ExerciseRepository();
const templateRepo = new TemplateRepository();

interface RoutineExercise {
  exerciseId: number;
  name: string;
  sets: number;
  reps: string;
  weight: string;
}

export default function EditRoutineModal() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, typography, spacing, borderRadius } = useTheme();

  const [routineName, setRoutineName] = useState('');
  const [exercises, setExercises] = useState<RoutineExercise[]>([]);
  const [loading, setLoading] = useState(true);

  // Exercise search panel
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const allExercises = useMemo(() => exerciseRepo.findAll(), []);
  const filteredExercises = useMemo(() =>
    searchQuery.trim()
      ? allExercises.filter((e) => e.name.toLowerCase().includes(searchQuery.toLowerCase()))
      : allExercises.slice(0, 30),
    [allExercises, searchQuery]
  );

  useEffect(() => {
    const templateId = parseInt(id);
    if (isNaN(templateId)) {
      Alert.alert('Error', 'Invalid routine ID.');
      router.back();
      return;
    }

    const template = templateRepo.findById(templateId);
    if (!template) {
      Alert.alert('Not found', 'Could not find the routine to edit.');
      router.back();
      return;
    }

    setRoutineName(template.name);

    const templateExercises = templateRepo.findExercisesByTemplate(templateId);
    const loaded: RoutineExercise[] = templateExercises.map((te) => ({
      exerciseId: te.exerciseId,
      name: exerciseRepo.findById(te.exerciseId)?.name ?? 'Exercise',
      sets: te.defaultSets,
      reps: te.defaultReps !== undefined ? String(te.defaultReps) : '',
      weight: te.defaultWeight !== undefined ? String(te.defaultWeight) : '',
    }));

    setExercises(loaded);
    setLoading(false);
  }, [id]);

  const addExerciseToRoutine = (exercise: Exercise) => {
    setExercises((prev) => [
      ...prev,
      { exerciseId: exercise.id, name: exercise.name, sets: 3, reps: '8', weight: '' },
    ]);
    setShowSearch(false);
    setSearchQuery('');
  };

  const removeExercise = (index: number) => {
    setExercises((prev) => prev.filter((_, i) => i !== index));
  };

  const updateExercise = (index: number, field: Partial<RoutineExercise>) => {
    setExercises((prev) => prev.map((e, i) => i === index ? { ...e, ...field } : e));
  };

  const handleSave = () => {
    if (!routineName.trim()) {
      Alert.alert('Name required', 'Please give your routine a name.');
      return;
    }
    if (exercises.length === 0) {
      Alert.alert('No exercises', 'Add at least one exercise to your routine.');
      return;
    }

    const templateId = parseInt(id);

    try {
      const db = require('../../src/core/database/db').getDatabase();

      db.withTransactionSync(() => {
        templateRepo.update(templateId, { name: routineName.trim() });

        const existing = templateRepo.findExercisesByTemplate(templateId);
        existing.forEach((te) => templateRepo.removeExercise(te.id));

        exercises.forEach((ex, position) => {
          templateRepo.addExercise({
            templateId,
            exerciseId: ex.exerciseId,
            position,
            defaultSets: ex.sets,
            defaultReps: parseInt(ex.reps) || undefined,
            defaultWeight: parseFloat(ex.weight) || undefined,
          });
        });
      });

      router.back();
    } catch {
      Alert.alert('Error', 'Could not save your routine. Please try again.');
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={[typography.bodyMedium, { color: colors.textSecondary }]}>Loading…</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Header */}
        <View style={{
          flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
          paddingHorizontal: spacing[5], paddingTop: spacing[4], paddingBottom: spacing[3],
          borderBottomWidth: 1, borderBottomColor: colors.border,
        }}>
          <TouchableOpacity
            onPress={() => router.back()}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={{
              width: ms(32), height: ms(32), borderRadius: ms(16),
              backgroundColor: colors.surface,
              borderWidth: 1, borderColor: colors.border,
              alignItems: 'center', justifyContent: 'center',
            }}
          >
            <Text style={{ color: colors.textSecondary, fontSize: 16, fontWeight: '600' }}>✕</Text>
          </TouchableOpacity>
          <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '700' }]}>
            Edit Routine
          </Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={[typography.bodyMedium, { color: colors.primary, fontWeight: '700' }]}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: spacing[5], gap: spacing[4] }}>
          {/* Name input */}
          <TextInput
            value={routineName}
            onChangeText={setRoutineName}
            placeholder="Routine name (e.g. Push Day)"
            placeholderTextColor={colors.textTertiary}
            style={[typography.headingSmall, {
              color: colors.textPrimary,
              backgroundColor: colors.surface,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.border,
              paddingHorizontal: spacing[4],
              paddingVertical: spacing[3],
              minHeight: 52,
            }]}
          />

          {/* Exercise list */}
          {exercises.length > 0 && (
            <View style={{ gap: spacing[3] }}>
              <Text style={[typography.labelMedium, { color: colors.textTertiary }]}>
                Exercises ({exercises.length})
              </Text>
              {exercises.map((ex, idx) => (
                <View
                  key={`${ex.exerciseId}-${idx}`}
                  style={{
                    backgroundColor: colors.surface,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: colors.border,
                    padding: spacing[4],
                    gap: spacing[3],
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '600', flex: 1 }]} numberOfLines={1}>
                      {ex.name}
                    </Text>
                    <TouchableOpacity onPress={() => removeExercise(idx)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                      <Text style={{ color: colors.error, fontSize: 18 }}>×</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Sets / Reps / Weight row */}
                  <View style={{ flexDirection: 'row', gap: spacing[3] }}>
                    {/* Sets stepper */}
                    <View style={{ alignItems: 'center', gap: 4 }}>
                      <Text style={[typography.caption, { color: colors.textTertiary }]}>Sets</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                        <TouchableOpacity
                          onPress={() => updateExercise(idx, { sets: Math.max(1, ex.sets - 1) })}
                          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                          style={{ width: ms(32), height: ms(32), borderRadius: 6, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}
                        >
                          <Text style={{ color: colors.textPrimary, fontSize: 16 }}>−</Text>
                        </TouchableOpacity>
                        <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '700', minWidth: 20, textAlign: 'center' }]}>
                          {ex.sets}
                        </Text>
                        <TouchableOpacity
                          onPress={() => updateExercise(idx, { sets: Math.min(20, ex.sets + 1) })}
                          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                          style={{ width: ms(32), height: ms(32), borderRadius: 6, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}
                        >
                          <Text style={{ color: colors.textPrimary, fontSize: 16 }}>+</Text>
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* Reps */}
                    <View style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                      <Text style={[typography.caption, { color: colors.textTertiary }]}>Reps</Text>
                      <TextInput
                        value={ex.reps}
                        onChangeText={(v) => updateExercise(idx, { reps: v })}
                        placeholder="8"
                        placeholderTextColor={colors.textTertiary}
                        keyboardType="number-pad"
                        style={[typography.bodyMedium, {
                          color: colors.textPrimary,
                          backgroundColor: colors.surfaceElevated,
                          borderRadius: 8,
                          borderWidth: 1,
                          borderColor: colors.border,
                          paddingHorizontal: spacing[2],
                          paddingVertical: spacing[1],
                          minHeight: 36,
                          textAlign: 'center',
                          width: '100%',
                        }]}
                      />
                    </View>

                    {/* Weight */}
                    <View style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                      <Text style={[typography.caption, { color: colors.textTertiary }]}>Weight</Text>
                      <TextInput
                        value={ex.weight}
                        onChangeText={(v) => updateExercise(idx, { weight: v })}
                        placeholder="—"
                        placeholderTextColor={colors.textTertiary}
                        keyboardType="decimal-pad"
                        style={[typography.bodyMedium, {
                          color: colors.textPrimary,
                          backgroundColor: colors.surfaceElevated,
                          borderRadius: 8,
                          borderWidth: 1,
                          borderColor: colors.border,
                          paddingHorizontal: spacing[2],
                          paddingVertical: spacing[1],
                          minHeight: 36,
                          textAlign: 'center',
                          width: '100%',
                        }]}
                      />
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Add exercise button */}
          <TouchableOpacity
            onPress={() => setShowSearch((s) => !s)}
            style={{
              paddingVertical: spacing[3],
              borderRadius: 12,
              borderWidth: 1.5,
              borderStyle: 'dashed',
              borderColor: colors.border,
              alignItems: 'center',
            }}
          >
            <Text style={[typography.labelMedium, { color: colors.textSecondary }]}>
              {showSearch ? '− Close Search' : '+ Add Exercise'}
            </Text>
          </TouchableOpacity>

          {/* Inline exercise search */}
          {showSearch && (
            <View style={{
              backgroundColor: colors.surface, borderRadius: 12,
              borderWidth: 1, borderColor: colors.border, overflow: 'hidden',
            }}>
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search exercises…"
                placeholderTextColor={colors.textTertiary}
                autoFocus
                style={[typography.bodyMedium, {
                  color: colors.textPrimary,
                  paddingHorizontal: spacing[4],
                  paddingVertical: spacing[3],
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border,
                  minHeight: 48,
                }]}
              />
              <FlatList
                data={filteredExercises}
                keyExtractor={(item) => String(item.id)}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    onPress={() => addExerciseToRoutine(item)}
                    style={{
                      paddingHorizontal: spacing[4],
                      paddingVertical: spacing[3],
                      borderBottomWidth: 1,
                      borderBottomColor: colors.border,
                      minHeight: 52,
                      justifyContent: 'center',
                    }}
                  >
                    <Text style={[typography.bodyMedium, { color: colors.textPrimary }]}>{item.name}</Text>
                    <Text style={[typography.caption, { color: colors.textTertiary, textTransform: 'capitalize' }]}>
                      {item.muscleGroup.replace('_', ' ')} · {item.equipment}
                    </Text>
                  </TouchableOpacity>
                )}
                ListEmptyComponent={
                  <View style={{ padding: spacing[5], alignItems: 'center' }}>
                    <Text style={[typography.bodySmall, { color: colors.textTertiary }]}>No exercises found</Text>
                  </View>
                }
              />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
