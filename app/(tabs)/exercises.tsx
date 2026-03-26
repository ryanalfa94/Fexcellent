import React, { useState, useMemo, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { useTheme } from '../../src/core/hooks/useTheme';
import { Exercise, MuscleGroup, Equipment } from '../../src/features/workout/types/workout.types';
import { ExerciseRepository } from '../../src/core/database/repositories/ExerciseRepository';
import { useActiveWorkout } from '../../src/features/workout/hooks/useActiveWorkout';
import { MUSCLE_GROUPS, EXERCISE_LEVELS } from '../../src/core/utils/constants';
import { ms } from '../../src/core/utils/responsive';

const exerciseRepo = new ExerciseRepository();

const PAGE_SIZE = 10;

const LEVEL_COLORS: Record<string, string> = {
  beginner: '#39E87A',
  intermediate: '#FFD60A',
  expert: '#FF6B35',
};

export default function ExercisesScreen() {
  const router = useRouter();
  const { colors, typography, spacing, borderRadius } = useTheme();
  const { activeWorkout, addExercise } = useActiveWorkout();
  const insets = useSafeAreaInsets();

  const [query, setQuery] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState<string | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  // Refresh list when returning from create-exercise modal
  useFocusEffect(useCallback(() => { setRefreshKey((k) => k + 1); }, []));

  const allExercises = useMemo(() => exerciseRepo.findAll(), [refreshKey]);

  const filtered = useMemo(() => {
    setPage(1);
    return allExercises.filter((e) => {
      const matchesQuery = !query || e.name.toLowerCase().includes(query.toLowerCase());
      const matchesMuscle = !selectedMuscle || e.muscleGroup === selectedMuscle;
      const matchesLevel = !selectedLevel || e.level === selectedLevel;
      return matchesQuery && matchesMuscle && matchesLevel;
    });
  }, [allExercises, query, selectedMuscle, selectedLevel]);

  const displayed = useMemo(() => filtered.slice(0, page * PAGE_SIZE), [filtered, page]);

  const loadMore = useCallback(() => {
    if (page * PAGE_SIZE < filtered.length) setPage((p) => p + 1);
  }, [page, filtered.length]);

  const handleAddToWorkout = (exercise: Exercise) => {
    addExercise(exercise.id);
    router.push('/workout/active');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View style={{
        paddingHorizontal: spacing[5],
        paddingTop: insets.top + spacing[4],
        paddingBottom: spacing[3],
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        gap: spacing[3],
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={[typography.displaySmall, { color: colors.textPrimary, fontWeight: '700' }]}>
            Exercises
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
            <Text style={[typography.caption, { color: colors.textTertiary }]}>
              {filtered.length} found
            </Text>
            <TouchableOpacity
              onPress={() => router.push('/modals/create-exercise')}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              style={{
                width: 32, height: 32, borderRadius: 16,
                backgroundColor: colors.primary,
                alignItems: 'center', justifyContent: 'center',
              }}
            >
              <Text style={{ color: '#fff', fontSize: 20, lineHeight: 24, fontWeight: '600' }}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Search */}
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search exercises…"
          placeholderTextColor={colors.textTertiary}
          style={[typography.bodyMedium, {
            backgroundColor: colors.surface,
            borderRadius: borderRadius.lg,
            paddingHorizontal: spacing[4],
            paddingVertical: spacing[3],
            color: colors.textPrimary,
            borderWidth: 1,
            borderColor: colors.border,
            minHeight: 44,
          }]}
          returnKeyType="search"
        />

        {/* Muscle filter */}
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
              <Text style={[typography.labelSmall, {
                color: selectedMuscle === item.value ? '#fff' : colors.textSecondary,
              }]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
        />

        {/* Level filter */}
        <View style={{ flexDirection: 'row', gap: spacing[2] }}>
          {[{ value: null, label: 'Any Level' }, ...EXERCISE_LEVELS].map((lvl) => {
            const active = selectedLevel === lvl.value;
            const dot = lvl.value ? LEVEL_COLORS[lvl.value] : undefined;
            return (
              <TouchableOpacity
                key={lvl.value ?? 'any'}
                onPress={() => setSelectedLevel(lvl.value)}
                style={{
                  flexDirection: 'row', alignItems: 'center', gap: 5,
                  paddingVertical: spacing[1] + 2,
                  paddingHorizontal: spacing[3],
                  borderRadius: borderRadius.full,
                  backgroundColor: active ? (dot ? dot + '25' : colors.primary) : colors.surface,
                  borderWidth: 1.5,
                  borderColor: active ? (dot ?? colors.primary) : colors.border,
                  minHeight: 44, justifyContent: 'center',
                }}
              >
                {dot && <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: dot }} />}
                <Text style={[typography.labelSmall, { color: active ? (dot ?? '#fff') : colors.textSecondary }]}>
                  {lvl.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Exercise list */}
      <FlatList
        data={displayed}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ paddingHorizontal: spacing[4], paddingBottom: 120 }}
        onEndReached={loadMore}
        onEndReachedThreshold={0.3}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <View style={{ alignItems: 'center', paddingVertical: spacing[10] }}>
            <Text style={{ fontSize: 36, marginBottom: spacing[3] }}>🔍</Text>
            <Text style={[typography.bodyMedium, { color: colors.textTertiary }]}>
              No exercises found
            </Text>
          </View>
        }
        ListFooterComponent={
          displayed.length > 0 && displayed.length < filtered.length ? (
            <View style={{ padding: spacing[4], alignItems: 'center' }}>
              <Text style={[typography.caption, { color: colors.textTertiary }]}>
                Showing {displayed.length} of {filtered.length}
              </Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => {
          const levelColor = item.level ? LEVEL_COLORS[item.level] : undefined;
          const hasInstructions = !!(item.instructions?.length);

          return (
            <TouchableOpacity
              onPress={() => router.push(`/modals/exercise-detail?id=${item.id}`)}
              activeOpacity={0.75}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: spacing[3],
                paddingHorizontal: spacing[1],
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
                minHeight: 60,
                gap: spacing[3],
              }}
            >
              {/* Level dot */}
              <View style={{
                width: ms(8), height: ms(8), borderRadius: ms(4),
                backgroundColor: levelColor ?? colors.border,
                flexShrink: 0,
              }} />

              {/* Name + meta */}
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyMedium, { color: colors.textPrimary, marginBottom: 2 }]}>
                  {item.name}
                </Text>
                <Text style={[typography.caption, { color: colors.textTertiary, textTransform: 'capitalize' }]}>
                  {item.muscleGroup.replace('_', ' ')} · {item.equipment}
                  {item.level ? ` · ${item.level}` : ''}
                </Text>
              </View>

              {/* Buttons */}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                {hasInstructions && (
                  <View style={{
                    width: ms(26), height: ms(26), borderRadius: ms(13),
                    backgroundColor: colors.primary + '15',
                    borderWidth: 1.5, borderColor: colors.primary + '50',
                    alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Text style={{ color: colors.primary, fontSize: 13, fontWeight: '800' }}>i</Text>
                  </View>
                )}
                {activeWorkout && (
                  <TouchableOpacity
                    onPress={() => handleAddToWorkout(item)}
                    hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
                    style={{
                      paddingHorizontal: spacing[3],
                      paddingVertical: spacing[1] + 2,
                      borderRadius: borderRadius.full,
                      backgroundColor: colors.primary + '20',
                      borderWidth: 1,
                      borderColor: colors.primary + '60',
                    }}
                  >
                    <Text style={[typography.labelSmall, { color: colors.primary, fontWeight: '700' }]}>
                      + Add
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}
