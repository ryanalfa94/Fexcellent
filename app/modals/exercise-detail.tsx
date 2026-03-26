import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  Image, ActivityIndicator, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '../../src/core/hooks/useTheme';
import { useSettingsStore } from '../../src/core/store';
import { format } from 'date-fns';
import { Exercise, PersonalRecord } from '../../src/features/workout/types/workout.types';
import { ExerciseRepository } from '../../src/core/database/repositories/ExerciseRepository';
import { PersonalRecordRepository } from '../../src/core/database/repositories/PersonalRecordRepository';
import { useActiveWorkout } from '../../src/features/workout/hooks/useActiveWorkout';
import { ms, scale } from '../../src/core/utils/responsive';

const exerciseRepo = new ExerciseRepository();
const prRepo = new PersonalRecordRepository();
const IMAGE_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';
const { width: SCREEN_WIDTH } = Dimensions.get('window');

const LEVEL_COLORS: Record<string, string> = {
  beginner: '#39E87A',
  intermediate: '#FFD60A',
  expert: '#FF6B35',
};

const FORCE_LABELS: Record<string, string> = {
  push: 'Push',
  pull: 'Pull',
  static: 'Static',
};

export default function ExerciseDetailModal() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, typography, spacing } = useTheme();

  const { activeWorkout, addExercise } = useActiveWorkout();
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [imageIndex, setImageIndex] = useState(0);
  const [imageLoading, setImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const [prs, setPrs] = useState<PersonalRecord[]>([]);
  const weightUnit = useSettingsStore((s) => s.weightUnit);

  useEffect(() => {
    if (id) {
      const numId = Number(id);
      const ex = exerciseRepo.findById(numId);
      setExercise(ex);
      setPrs(prRepo.findByExercise(numId).slice(0, 5));
    }
  }, [id]);

  if (!exercise) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.primary} />
      </SafeAreaView>
    );
  }

  const levelColor = exercise.level ? (LEVEL_COLORS[exercise.level] ?? colors.primary) : colors.primary;
  const hasImages = !!exercise.sourceId;
  const imageUrl = hasImages
    ? `${IMAGE_BASE}${exercise.sourceId}/${imageIndex}.jpg`
    : null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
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
        <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '700', flex: 1, textAlign: 'center', marginHorizontal: spacing[3] }]} numberOfLines={1}>
          {exercise.name}
        </Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: activeWorkout ? 100 : 40 }}>

        {/* Exercise image */}
        {imageUrl ? (
          <View style={{ width: SCREEN_WIDTH, height: SCREEN_WIDTH * 0.6, backgroundColor: colors.surface }}>
            {imageLoading && !imageError && (
              <View style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}>
                <ActivityIndicator color={colors.primary} />
              </View>
            )}
            {imageError ? (
              <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 40 }}>🏋️</Text>
              </View>
            ) : (
              <Image
                source={{ uri: imageUrl }}
                style={{ width: '100%', height: '100%', resizeMode: 'cover' }}
                onLoadStart={() => { setImageLoading(true); setImageError(false); }}
                onLoadEnd={() => setImageLoading(false)}
                onError={() => { setImageLoading(false); setImageError(true); }}
              />
            )}

            {/* Image switcher — start / end position */}
            {!imageError && (
              <View style={{
                position: 'absolute', bottom: spacing[3], right: spacing[3],
                flexDirection: 'row', gap: spacing[2],
              }}>
                {[0, 1].map((i) => (
                  <TouchableOpacity
                    key={i}
                    onPress={() => { setImageIndex(i); setImageLoading(true); setImageError(false); }}
                    style={{
                      paddingHorizontal: spacing[3], paddingVertical: spacing[1] + 2,
                      borderRadius: 20,
                      backgroundColor: imageIndex === i ? colors.primary : colors.surface + 'CC',
                      borderWidth: 1, borderColor: imageIndex === i ? colors.primary : colors.border,
                    }}
                  >
                    <Text style={[typography.caption, {
                      color: imageIndex === i ? colors.primaryForeground : colors.textSecondary,
                      fontWeight: '600',
                    }]}>
                      {i === 0 ? 'Start' : 'End'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        ) : (
          <View style={{
            width: SCREEN_WIDTH, height: scale(160),
            backgroundColor: colors.surface,
            alignItems: 'center', justifyContent: 'center',
          }}>
            <Text style={{ fontSize: 48 }}>🏋️</Text>
          </View>
        )}

        <View style={{ padding: spacing[5], gap: spacing[5] }}>

          {/* Metadata chips */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] }}>
            {exercise.level && (
              <View style={{
                flexDirection: 'row', alignItems: 'center', gap: 5,
                backgroundColor: levelColor + '18', borderRadius: 20,
                paddingVertical: spacing[1] + 2, paddingHorizontal: spacing[3],
                borderWidth: 1, borderColor: levelColor + '40',
              }}>
                <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: levelColor }} />
                <Text style={[typography.labelSmall, { color: levelColor, fontWeight: '600', textTransform: 'capitalize' }]}>
                  {exercise.level}
                </Text>
              </View>
            )}
            {exercise.force && (
              <View style={{
                backgroundColor: colors.surface, borderRadius: 20,
                paddingVertical: spacing[1] + 2, paddingHorizontal: spacing[3],
                borderWidth: 1, borderColor: colors.border,
              }}>
                <Text style={[typography.labelSmall, { color: colors.textSecondary }]}>
                  {FORCE_LABELS[exercise.force] ?? exercise.force}
                </Text>
              </View>
            )}
            <View style={{
              backgroundColor: colors.surface, borderRadius: 20,
              paddingVertical: spacing[1] + 2, paddingHorizontal: spacing[3],
              borderWidth: 1, borderColor: colors.border,
            }}>
              <Text style={[typography.labelSmall, { color: colors.textSecondary, textTransform: 'capitalize' }]}>
                {exercise.movementType}
              </Text>
            </View>
            <View style={{
              backgroundColor: colors.surface, borderRadius: 20,
              paddingVertical: spacing[1] + 2, paddingHorizontal: spacing[3],
              borderWidth: 1, borderColor: colors.border,
            }}>
              <Text style={[typography.labelSmall, { color: colors.textSecondary, textTransform: 'capitalize' }]}>
                {exercise.equipment}
              </Text>
            </View>
          </View>

          {/* Muscles */}
          <View style={{ gap: spacing[2] }}>
            <Text style={[typography.labelMedium, { color: colors.textTertiary, fontWeight: '700', letterSpacing: 0.5 }]}>
              PRIMARY MUSCLES
            </Text>
            <Text style={[typography.bodyMedium, { color: colors.textPrimary, textTransform: 'capitalize' }]}>
              {exercise.muscleGroup.replace('_', ' ')}
            </Text>
            {exercise.secondaryMuscles && exercise.secondaryMuscles.length > 0 && (
              <>
                <Text style={[typography.labelMedium, { color: colors.textTertiary, fontWeight: '700', letterSpacing: 0.5, marginTop: spacing[2] }]}>
                  SECONDARY MUSCLES
                </Text>
                <Text style={[typography.bodyMedium, { color: colors.textSecondary, textTransform: 'capitalize' }]}>
                  {exercise.secondaryMuscles.join(', ')}
                </Text>
              </>
            )}
          </View>

          {/* Instructions */}
          {exercise.instructions && exercise.instructions.length > 0 && (
            <View style={{ gap: spacing[3] }}>
              <Text style={[typography.labelMedium, { color: colors.textTertiary, fontWeight: '700', letterSpacing: 0.5 }]}>
                HOW TO PERFORM
              </Text>
              <View style={{ gap: spacing[3] }}>
                {exercise.instructions.map((step, idx) => (
                  <View
                    key={idx}
                    style={{
                      flexDirection: 'row',
                      gap: spacing[3],
                      alignItems: 'flex-start',
                    }}
                  >
                    <View style={{
                      width: 24, height: 24, borderRadius: 12,
                      backgroundColor: colors.primary + '20',
                      borderWidth: 1, borderColor: colors.primary + '40',
                      alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0, marginTop: 1,
                    }}>
                      <Text style={[typography.caption, { color: colors.primary, fontWeight: '700' }]}>
                        {idx + 1}
                      </Text>
                    </View>
                    <Text style={[typography.bodySmall, { color: colors.textSecondary, flex: 1, lineHeight: 20 }]}>
                      {step}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Personal Records */}
          {prs.length > 0 && (
            <View style={{ gap: spacing[3] }}>
              <Text style={[typography.labelMedium, { color: colors.textTertiary, fontWeight: '700', letterSpacing: 0.5 }]}>
                PERSONAL RECORDS
              </Text>
              <View style={{
                backgroundColor: colors.surface, borderRadius: 12,
                borderWidth: 1, borderColor: colors.border, overflow: 'hidden',
              }}>
                {prs.map((pr, i) => (
                  <View
                    key={pr.id}
                    style={{
                      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                      paddingHorizontal: spacing[4], paddingVertical: spacing[3],
                      borderBottomWidth: i < prs.length - 1 ? 1 : 0,
                      borderBottomColor: colors.border,
                      backgroundColor: i === 0 ? colors.primary + '10' : 'transparent',
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                      {i === 0 && <Text style={{ fontSize: 14 }}>🏆</Text>}
                      <Text style={[typography.bodyMedium, { color: i === 0 ? colors.primary : colors.textPrimary, fontWeight: i === 0 ? '700' : '400' }]}>
                        {pr.weight} {weightUnit} × {pr.reps}
                      </Text>
                    </View>
                    <Text style={[typography.caption, { color: colors.textTertiary }]}>
                      {format(new Date(pr.achievedAt), 'MMM d, yyyy')}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

        </View>
      </ScrollView>
      {/* Add to Workout — only shown when a workout is active */}
      {activeWorkout && (
        <View style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          padding: spacing[4],
          backgroundColor: colors.background,
          borderTopWidth: 1,
          borderTopColor: colors.border,
        }}>
          <TouchableOpacity
            onPress={() => {
              addExercise(exercise.id);
              router.back();
            }}
            style={{
              backgroundColor: colors.primary,
              borderRadius: 14,
              paddingVertical: spacing[4],
              alignItems: 'center',
            }}
          >
            <Text style={[typography.labelLarge, { color: colors.primaryForeground, fontWeight: '700' }]}>
              + Add to Workout
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}
