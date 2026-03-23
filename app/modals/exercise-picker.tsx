import React, { useState, useMemo } from 'react';
import { FlatList, View, Text, TouchableOpacity, TextInput, Alert, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../../src/core/ui/layout/Screen';
import { Header } from '../../src/core/ui/layout/Header';
import { useTheme } from '../../src/core/hooks/useTheme';
import { Exercise, MuscleGroup, Equipment } from '../../src/features/workout/types/workout.types';
import { ExerciseRepository } from '../../src/core/database/repositories/ExerciseRepository';
import { useActiveWorkout } from '../../src/features/workout/hooks/useActiveWorkout';
import { MUSCLE_GROUPS } from '../../src/core/utils/constants';
import { Badge } from '../../src/core/ui/components/Badge';
import { EmptyState } from '../../src/core/ui/components/EmptyState';

const exerciseRepo = new ExerciseRepository();

const EQUIPMENT_OPTIONS: { value: Equipment; label: string }[] = [
  { value: 'barbell', label: 'Barbell' },
  { value: 'dumbbell', label: 'Dumbbell' },
  { value: 'bodyweight', label: 'Bodyweight' },
  { value: 'machine', label: 'Machine' },
  { value: 'cable', label: 'Cable' },
  { value: 'other', label: 'Other' },
];

export default function ExercisePickerModal() {
  const router = useRouter();
  const { colors, typography, spacing, borderRadius } = useTheme();
  const { addExercise } = useActiveWorkout();
  const [query, setQuery] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  // Create form state
  const [newName, setNewName] = useState('');
  const [newMuscle, setNewMuscle] = useState<MuscleGroup>('other');
  const [newEquipment, setNewEquipment] = useState<Equipment>('other');

  const [allExercises, setAllExercises] = useState<Exercise[]>(() => exerciseRepo.findAll());

  const filtered = useMemo(() => {
    return allExercises.filter((e) => {
      const matchesQuery = !query || e.name.toLowerCase().includes(query.toLowerCase());
      const matchesMuscle = !selectedMuscle || e.muscleGroup === selectedMuscle;
      return matchesQuery && matchesMuscle;
    });
  }, [allExercises, query, selectedMuscle]);

  const handleSelect = (exercise: Exercise) => {
    addExercise(exercise.id);
    router.back();
  };

  const handleCreateExercise = () => {
    if (!newName.trim()) {
      Alert.alert('Name required', 'Please enter a name for the exercise.');
      return;
    }
    const exercise = exerciseRepo.create({
      name: newName.trim(),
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
    // Immediately add to workout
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
                minHeight: 36,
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
                    minHeight: 36,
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
                    minHeight: 36,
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
              onPress={() => setShowCreate(false)}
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
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ paddingHorizontal: spacing[4], paddingBottom: spacing[8] }}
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
            filtered.length > 0 ? (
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
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => handleSelect(item)}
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
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyMedium, { color: colors.textPrimary }]}>{item.name}</Text>
                <Text style={[typography.caption, { color: colors.textTertiary, textTransform: 'capitalize' }]}>
                  {item.muscleGroup.replace('_', ' ')} · {item.equipment}
                  {item.isCustom ? ' · Custom' : ''}
                </Text>
              </View>
              {item.isBodyweight && <Badge label="BW" variant="neutral" />}
            </TouchableOpacity>
          )}
        />
      )}
    </Screen>
  );
}
