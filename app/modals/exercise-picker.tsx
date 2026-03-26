import React, { useState, useMemo, useCallback } from 'react';
import { FlatList, View, Text, TouchableOpacity, TextInput, Alert, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../../src/core/ui/layout/Screen';
import { Header } from '../../src/core/ui/layout/Header';
import { useTheme } from '../../src/core/hooks/useTheme';
import { Exercise, MuscleGroup, Equipment } from '../../src/features/workout/types/workout.types';
import { ExerciseRepository } from '../../src/core/database/repositories/ExerciseRepository';
import { useActiveWorkout } from '../../src/features/workout/hooks/useActiveWorkout';
import { MUSCLE_GROUPS, EXERCISE_LEVELS } from '../../src/core/utils/constants';
import { Badge } from '../../src/core/ui/components/Badge';
import { ms } from '../../src/core/utils/responsive';

const exerciseRepo = new ExerciseRepository();

const EQUIPMENT_OPTIONS: { value: Equipment; label: string }[] = [
  { value: 'barbell', label: 'Barbell' },
  { value: 'dumbbell', label: 'Dumbbell' },
  { value: 'bodyweight', label: 'Bodyweight' },
  { value: 'machine', label: 'Machine' },
  { value: 'cable', label: 'Cable' },
  { value: 'kettlebell', label: 'Kettlebell' },
  { value: 'bands', label: 'Bands' },
  { value: 'other', label: 'Other' },
];

const LEVEL_COLORS: Record<string, string> = {
  beginner: '#39E87A',
  intermediate: '#FFD60A',
  expert: '#FF6B35',
};

export default function ExercisePickerModal() {
  const router = useRouter();
  const { colors, typography, spacing, borderRadius } = useTheme();
  const { addExercise } = useActiveWorkout();
  const [query, setQuery] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState<string | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  // Create form state
  const [newName, setNewName] = useState('');
  const [newMuscle, setNewMuscle] = useState<MuscleGroup>('other');
  const [newEquipment, setNewEquipment] = useState<Equipment>('other');

  const [allExercises, setAllExercises] = useState<Exercise[]>(() => exerciseRepo.findAll());
  const PAGE_SIZE = 10;
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    setPage(1); // reset pagination whenever filters change
    return allExercises.filter((e) => {
      const matchesQuery = !query || e.name.toLowerCase().includes(query.toLowerCase());
      const matchesMuscle = !selectedMuscle || e.muscleGroup === selectedMuscle;
      const matchesLevel = !selectedLevel || e.level === selectedLevel;
      return matchesQuery && matchesMuscle && matchesLevel;
    });
  }, [allExercises, query, selectedMuscle, selectedLevel]);

  const displayed = useMemo(() => filtered.slice(0, page * PAGE_SIZE), [filtered, page]);

  const loadMore = useCallback(() => {
    if (page * PAGE_SIZE < filtered.length) {
      setPage((p) => p + 1);
    }
  }, [page, filtered.length]);

  const handleSelect = (exercise: Exercise) => {
    addExercise(exercise.id);
    router.back();
  };

  const handleInfo = (exercise: Exercise) => {
    router.push(`/modals/exercise-detail?id=${exercise.id}`);
  };

  const handleCreateExercise = () => {
    const trimmed = newName.trim();
    if (!trimmed) {
      Alert.alert('Name required', 'Please enter a name for the exercise.');
      return;
    }
    if (trimmed.length > 60) {
      Alert.alert('Name too long', 'Exercise name must be 60 characters or less.');
      return;
    }
    const exercise = exerciseRepo.create({
      name: trimmed,
      muscleGroup: newMuscle,
      equipment: newEquipment,
      movementType: 'other',
      isBodyweight: newEquipment === 'bodyweight',
      isCustom: true,
      createdAt: Date.now(),
    });
    setAllExercises(exerciseRepo.findAll());
    setShowCreate(false);
    setNewName('');
    setNewMuscle('other');
    setNewEquipment('other');
    addExercise(exercise.id);
    router.back();
  };

  return (
    <Screen style={{ backgroundColor: colors.background }}>
      <Header title="Add Exercise" showBack />

      <View style={{ padding: spacing[4], gap: spacing[3] }}>
        {/* Search */}
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search exercises..."
          placeholderTextColor={colors.inputPlaceholder}
          style={[
            typography.bodyMedium,
            {
              backgroundColor: colors.inputBackground,
              borderRadius: borderRadius.lg,
              paddingHorizontal: spacing[4],
              paddingVertical: spacing[3],
              color: colors.inputText,
              minHeight: 44,
            },
          ]}
          autoFocus
          returnKeyType="search"
        />

        {/* Muscle group filter */}
        <FlatList
          horizontal
          data={[{ value: null, label: 'All' }, ...MUSCLE_GROUPS]}
          keyExtractor={(item) => item.value ?? 'all'}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: spacing[2] }}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => setSelectedMuscle(item.value)}
              style={{
                paddingVertical: spacing[1] + 2,
                paddingHorizontal: spacing[3],
                borderRadius: borderRadius.full,
                backgroundColor: selectedMuscle === item.value ? colors.primary : colors.surface,
                borderWidth: 1.5,
                borderColor: selectedMuscle === item.value ? colors.primary : colors.border,
                minHeight: 44,
                justifyContent: 'center',
              }}
            >
              <Text
                style={[
                  typography.labelSmall,
                  { color: selectedMuscle === item.value ? '#fff' : colors.textSecondary },
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
        />

        {/* Level filter */}
        <View style={{ flexDirection: 'row', gap: spacing[2] }}>
          {[{ value: null, label: 'Any Level' }, ...EXERCISE_LEVELS].map((lvl) => {
            const active = selectedLevel === lvl.value;
            const dotColor = lvl.value ? LEVEL_COLORS[lvl.value] : undefined;
            return (
              <TouchableOpacity
                key={lvl.value ?? 'any'}
                onPress={() => setSelectedLevel(lvl.value)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 5,
                  paddingVertical: spacing[1] + 2,
                  paddingHorizontal: spacing[3],
                  borderRadius: borderRadius.full,
                  backgroundColor: active ? (dotColor ? dotColor + '25' : colors.primary) : colors.surface,
                  borderWidth: 1.5,
                  borderColor: active ? (dotColor ?? colors.primary) : colors.border,
                  minHeight: 44,
                  justifyContent: 'center',
                }}
              >
                {dotColor && (
                  <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: dotColor }} />
                )}
                <Text style={[typography.labelSmall, { color: active ? (dotColor ?? '#fff') : colors.textSecondary }]}>
                  {lvl.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {showCreate ? (
        <ScrollView contentContainerStyle={{ padding: spacing[4], gap: spacing[4] }}>
          <Text style={[typography.headingSmall, { color: colors.textPrimary, fontWeight: '700' }]}>
            Create Exercise
          </Text>

          <TextInput
            value={newName}
            onChangeText={setNewName}
            placeholder="Exercise name"
            placeholderTextColor={colors.textTertiary}
            autoFocus
            style={[typography.bodyMedium, {
              color: colors.textPrimary,
              backgroundColor: colors.surface,
              borderRadius: borderRadius.lg,
              borderWidth: 1,
              borderColor: colors.border,
              paddingHorizontal: spacing[4],
              paddingVertical: spacing[3],
              minHeight: 48,
            }]}
          />

          <View style={{ gap: spacing[2] }}>
            <Text style={[typography.labelMedium, { color: colors.textTertiary }]}>Muscle Group</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing[2] }}>
              {MUSCLE_GROUPS.map((mg) => (
                <TouchableOpacity
                  key={mg.value}
                  onPress={() => setNewMuscle(mg.value as MuscleGroup)}
                  style={{
                    paddingVertical: spacing[1] + 2,
                    paddingHorizontal: spacing[3],
                    borderRadius: borderRadius.full,
                    backgroundColor: newMuscle === mg.value ? colors.primary : colors.surface,
                    borderWidth: 1.5,
                    borderColor: newMuscle === mg.value ? colors.primary : colors.border,
                    minHeight: 44,
                    justifyContent: 'center',
                  }}
                >
                  <Text style={[typography.labelSmall, { color: newMuscle === mg.value ? '#fff' : colors.textSecondary }]}>
                    {mg.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={{ gap: spacing[2] }}>
            <Text style={[typography.labelMedium, { color: colors.textTertiary }]}>Equipment</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing[2] }}>
              {EQUIPMENT_OPTIONS.map((eq) => (
                <TouchableOpacity
                  key={eq.value}
                  onPress={() => setNewEquipment(eq.value)}
                  style={{
                    paddingVertical: spacing[1] + 2,
                    paddingHorizontal: spacing[3],
                    borderRadius: borderRadius.full,
                    backgroundColor: newEquipment === eq.value ? colors.primary : colors.surface,
                    borderWidth: 1.5,
                    borderColor: newEquipment === eq.value ? colors.primary : colors.border,
                    minHeight: 44,
                    justifyContent: 'center',
                  }}
                >
                  <Text style={[typography.labelSmall, { color: newEquipment === eq.value ? '#fff' : colors.textSecondary }]}>
                    {eq.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={{ flexDirection: 'row', gap: spacing[3] }}>
            <TouchableOpacity
              onPress={() => { setShowCreate(false); setNewName(''); setNewMuscle('other'); setNewEquipment('other'); }}
              style={{
                flex: 1, paddingVertical: spacing[3], borderRadius: borderRadius.lg,
                borderWidth: 1, borderColor: colors.border, alignItems: 'center',
              }}
            >
              <Text style={[typography.labelMedium, { color: colors.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleCreateExercise}
              style={{
                flex: 1, paddingVertical: spacing[3], borderRadius: borderRadius.lg,
                backgroundColor: colors.primary, alignItems: 'center',
              }}
            >
              <Text style={[typography.labelMedium, { color: colors.primaryForeground, fontWeight: '700' }]}>
                Add to Workout
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      ) : (
        <FlatList
          data={displayed}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ paddingHorizontal: spacing[4], paddingBottom: spacing[8] }}
          onEndReached={loadMore}
          onEndReachedThreshold={0.3}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', paddingVertical: spacing[8] }}>
              <Text style={[typography.bodyMedium, { color: colors.textTertiary, marginBottom: spacing[4] }]}>
                No exercises found
              </Text>
              <TouchableOpacity
                onPress={() => { setNewName(query); setShowCreate(true); }}
                style={{
                  paddingVertical: spacing[3],
                  paddingHorizontal: spacing[5],
                  borderRadius: borderRadius.lg,
                  backgroundColor: colors.primary + '20',
                  borderWidth: 1,
                  borderColor: colors.primary,
                }}
              >
                <Text style={[typography.labelMedium, { color: colors.primary }]}>
                  + Create "{query || 'Custom Exercise'}"
                </Text>
              </TouchableOpacity>
            </View>
          }
          ListFooterComponent={
            displayed.length > 0 ? (
              <TouchableOpacity
                onPress={() => setShowCreate(true)}
                style={{
                  marginTop: spacing[4],
                  paddingVertical: spacing[3],
                  borderRadius: borderRadius.lg,
                  borderWidth: 1.5,
                  borderStyle: 'dashed',
                  borderColor: colors.border,
                  alignItems: 'center',
                }}
              >
                <Text style={[typography.labelMedium, { color: colors.textSecondary }]}>
                  + Create Custom Exercise
                </Text>
              </TouchableOpacity>
            ) : null
          }
          renderItem={({ item }) => {
            const levelColor = item.level ? LEVEL_COLORS[item.level] : undefined;
            return (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingVertical: spacing[3],
                  paddingHorizontal: spacing[2],
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border,
                  minHeight: 56,
                  gap: spacing[3],
                }}
              >
                <TouchableOpacity style={{ flex: 1 }} onPress={() => handleSelect(item)}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                    {levelColor && (
                      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: levelColor }} />
                    )}
                    <Text style={[typography.bodyMedium, { color: colors.textPrimary }]}>{item.name}</Text>
                  </View>
                  <Text style={[typography.caption, { color: colors.textTertiary, textTransform: 'capitalize' }]}>
                    {item.muscleGroup.replace('_', ' ')} · {item.equipment}
                    {item.isCustom ? ' · Custom' : ''}
                  </Text>
                </TouchableOpacity>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                  {item.isBodyweight && <Badge label="BW" variant="neutral" />}
                  {item.instructions && item.instructions.length > 0 && (
                    <TouchableOpacity
                      onPress={() => handleInfo(item)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      style={{
                        width: ms(28), height: ms(28), borderRadius: ms(14),
                        backgroundColor: colors.surface,
                        borderWidth: 1, borderColor: colors.border,
                        alignItems: 'center', justifyContent: 'center',
                      }}
                    >
                      <Text style={{ fontSize: 13, color: colors.textSecondary, fontWeight: '700' }}>i</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          }}
        />
      )}
    </Screen>
  );
}
