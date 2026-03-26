import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../../core/hooks/useTheme';
import { WorkoutExercise } from '../types/workout.types';
import { SetRow } from './SetRow';
import { useActiveWorkout } from '../hooks/useActiveWorkout';
import { useSettingsStore } from '../../../core/store';
import { getDatabase } from '../../../core/database/db';
import { ExerciseRepository } from '../../../core/database/repositories/ExerciseRepository';

const exerciseRepo = new ExerciseRepository();

interface PrevSet { weight: number | null; reps: number | null }

interface ExerciseCardProps {
  workoutExercise: WorkoutExercise;
  exerciseName: string;
  /** Pass the next exercise's id so we can offer "Superset with next" */
  nextExerciseId?: number;
  /** True when this exercise already shares a superset with the next one */
  isSupersetWithNext?: boolean;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}

export function ExerciseCard({
  workoutExercise: we,
  exerciseName,
  nextExerciseId,
  isSupersetWithNext,
  canMoveUp,
  canMoveDown,
  onMoveUp,
  onMoveDown,
}: ExerciseCardProps) {
  const router = useRouter();
  const { colors, typography, spacing, borderRadius, shadows } = useTheme();
  const weightUnit = useSettingsStore((s) => s.weightUnit);
  const [collapsed, setCollapsed] = useState(false);
  const [prevSets, setPrevSets] = useState<PrevSet[]>([]);
  const [hasInstructions, setHasInstructions] = useState(false);

  useEffect(() => {
    const ex = exerciseRepo.findById(we.exerciseId);
    setHasInstructions(!!(ex?.instructions?.length));
  }, [we.exerciseId]);
  const { activeWorkout, addSet, updateSet, completeSet, uncompleteSet, deleteSet, removeExercise, linkSuperset, unlinkSuperset } = useActiveWorkout();

  // Load previous performance for this exercise
  useEffect(() => {
    if (!activeWorkout) return;
    try {
      const db = getDatabase();
      const rows = db.getAllSync<{ weight: number | null; reps: number | null }>(
        `SELECT s.weight, s.reps
         FROM sets s
         JOIN workout_exercises we ON we.id = s.workout_exercise_id
         JOIN workout_sessions ws ON ws.id = we.workout_id
         WHERE we.exercise_id = ?
           AND ws.finished_at IS NOT NULL
           AND ws.id != ?
           AND s.is_complete = 1
         ORDER BY ws.started_at DESC, s.position ASC
         LIMIT 5`,
        [we.exerciseId, activeWorkout.id]
      );
      setPrevSets(rows);
    } catch { /* no prev data */ }
  }, [we.exerciseId, activeWorkout?.id]);

  const completedCount = we.sets.filter((s) => s.isComplete).length;
  const inSuperset = we.supersetGroupId != null;

  // Intensity technique badges shown in the card header
  const hasDropSets = we.sets.some((s) => s.setType === 'drop');
  const hasFailureSets = we.sets.some((s) => s.setType === 'failure');
  const hasWarmupSets = we.sets.some((s) => s.setType === 'warmup');

  const handleRemoveExercise = () => {
    Alert.alert(
      'Remove Exercise',
      `Remove ${exerciseName} from this workout?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => removeExercise(we.id) },
      ]
    );
  };

  const handleSupersetToggle = () => {
    if (inSuperset) {
      unlinkSuperset(we.id);
    } else if (nextExerciseId != null) {
      linkSuperset(we.id, nextExerciseId);
    }
  };

  return (
    <View
      style={[
        {
          backgroundColor: colors.cardBackground,
          borderRadius: borderRadius.xl,
          borderWidth: inSuperset ? 0 : 1,
          borderColor: colors.cardBorder,
          marginBottom: isSupersetWithNext ? 0 : spacing[3],
          overflow: 'hidden',
          ...(inSuperset ? {} : shadows.sm),
        },
      ]}
    >
      {/* Exercise header */}
      <View style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing[4],
        paddingVertical: spacing[3],
        gap: spacing[3],
      }}>
        <TouchableOpacity
          onPress={() => setCollapsed((c) => !c)}
          style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}
        >
          <View style={{ flex: 1 }}>
            <Text style={[typography.headingSmall, { color: colors.textPrimary }]} numberOfLines={1}>
              {exerciseName}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[1], marginTop: 2, flexWrap: 'wrap' }}>
              <Text style={[typography.caption, { color: colors.textTertiary }]}>
                {completedCount}/{we.sets.length} sets
              </Text>
              {inSuperset && (
                <View style={{ paddingHorizontal: 5, paddingVertical: 1, borderRadius: 4, backgroundColor: '#4ECDC4' + '22' }}>
                  <Text style={{ color: '#4ECDC4', fontSize: 8, fontWeight: '800', letterSpacing: 0.5 }}>SUPERSET</Text>
                </View>
              )}
              {hasDropSets && (
                <View style={{ paddingHorizontal: 5, paddingVertical: 1, borderRadius: 4, backgroundColor: '#38BDF8' + '22' }}>
                  <Text style={{ color: '#38BDF8', fontSize: 8, fontWeight: '800', letterSpacing: 0.5 }}>DROP SET</Text>
                </View>
              )}
              {hasFailureSets && (
                <View style={{ paddingHorizontal: 5, paddingVertical: 1, borderRadius: 4, backgroundColor: '#F43F5E' + '22' }}>
                  <Text style={{ color: '#F43F5E', fontSize: 8, fontWeight: '800', letterSpacing: 0.5 }}>TO FAILURE</Text>
                </View>
              )}
            </View>
          </View>
          <Text style={[typography.bodyMedium, { color: colors.textTertiary }]}>
            {collapsed ? '▼' : '▲'}
          </Text>
        </TouchableOpacity>

        {/* Superset button — only show if there's a next exercise or currently supersetted */}
        {(nextExerciseId != null || inSuperset) && (
          <TouchableOpacity
            onPress={handleSupersetToggle}
            hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
            style={{
              paddingHorizontal: spacing[2],
              paddingVertical: 4,
              borderRadius: 6,
              backgroundColor: inSuperset ? '#4ECDC4' + '25' : colors.surfaceElevated,
              borderWidth: 1,
              borderColor: inSuperset ? '#4ECDC4' : colors.border,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 3,
            }}
          >
            <Text style={{ color: inSuperset ? '#4ECDC4' : colors.textTertiary, fontSize: 11 }}>⇄</Text>
            <Text style={{ color: inSuperset ? '#4ECDC4' : colors.textTertiary, fontSize: 9, fontWeight: '700', letterSpacing: 0.3 }}>
              {inSuperset ? 'SUPER' : 'SS'}
            </Text>
          </TouchableOpacity>
        )}

        {/* Exercise info */}
        {hasInstructions && (
          <TouchableOpacity
            onPress={() => router.push(`/modals/exercise-detail?id=${we.exerciseId}`)}
            hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
            style={{
              width: 28, height: 28, borderRadius: 14,
              backgroundColor: colors.surfaceElevated,
              borderWidth: 1, borderColor: colors.border,
              alignItems: 'center', justifyContent: 'center',
            }}
          >
            <Text style={{ color: colors.textTertiary, fontSize: 13, fontWeight: '700' }}>i</Text>
          </TouchableOpacity>
        )}

        {/* Reorder buttons */}
        {(canMoveUp || canMoveDown) && (
          <View style={{ flexDirection: 'column', gap: 2 }}>
            <TouchableOpacity
              onPress={onMoveUp}
              disabled={!canMoveUp}
              hitSlop={{ top: 4, bottom: 2, left: 4, right: 4 }}
              style={{ width: 24, height: 20, alignItems: 'center', justifyContent: 'center', opacity: canMoveUp ? 1 : 0.2 }}
            >
              <Text style={{ color: colors.textTertiary, fontSize: 12, lineHeight: 14 }}>▲</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onMoveDown}
              disabled={!canMoveDown}
              hitSlop={{ top: 2, bottom: 4, left: 4, right: 4 }}
              style={{ width: 24, height: 20, alignItems: 'center', justifyContent: 'center', opacity: canMoveDown ? 1 : 0.2 }}
            >
              <Text style={{ color: colors.textTertiary, fontSize: 12, lineHeight: 14 }}>▼</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Remove exercise */}
        <TouchableOpacity
          onPress={handleRemoveExercise}
          hitSlop={{ top: 8, bottom: 8, left: 4, right: 8 }}
          style={{
            width: 32, height: 32,
            alignItems: 'center', justifyContent: 'center',
            borderRadius: 8,
            backgroundColor: colors.error + '15',
          }}
        >
          <Text style={{ color: colors.error, fontSize: 16, fontWeight: '600' }}>×</Text>
        </TouchableOpacity>
      </View>

      {!collapsed && (
        <View style={{ paddingHorizontal: spacing[3], paddingBottom: spacing[3] }}>
          {/* Previous performance hint + 1RM estimate */}
          {prevSets.length > 0 && (() => {
            // Epley 1RM: weight × (1 + reps/30) — only meaningful for reps > 1
            const best1RM = prevSets.reduce((best, ps) => {
              if (ps.weight == null || ps.reps == null || ps.reps < 1) return best;
              const est = ps.weight * (1 + ps.reps / 30);
              return est > best ? est : best;
            }, 0);
            return (
              <View style={{
                marginHorizontal: spacing[2],
                marginBottom: spacing[2],
                paddingHorizontal: spacing[3],
                paddingVertical: spacing[2],
                borderRadius: borderRadius.md,
                backgroundColor: colors.surfaceElevated,
                borderWidth: 1,
                borderColor: colors.border,
              }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={[typography.labelSmall, { color: colors.textTertiary }]}>
                    Last session
                  </Text>
                  {best1RM > 0 && (
                    <Text style={[typography.labelSmall, { color: colors.primary + 'CC' }]}>
                      Est. 1RM: {Math.round(best1RM)} {weightUnit}
                    </Text>
                  )}
                </View>
                <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>
                  {prevSets.map((ps, i) =>
                    `${ps.weight != null ? `${ps.weight} ${weightUnit}` : '—'} × ${ps.reps != null ? ps.reps : '—'}${i < prevSets.length - 1 ? '  ·  ' : ''}`
                  ).join('')}
                </Text>
              </View>
            );
          })()}

          {/* Column headers */}
          <View style={{ flexDirection: 'row', paddingHorizontal: spacing[2], marginBottom: spacing[1], gap: spacing[2] }}>
            <View style={{ width: 28 }} />
            <View style={{ width: 34, alignItems: 'center' }}>
              <Text style={[typography.labelSmall, { color: colors.textTertiary, fontSize: 9 }]}>TYPE</Text>
            </View>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={[typography.labelSmall, { color: colors.textTertiary }]}>{weightUnit.toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={[typography.labelSmall, { color: colors.textTertiary }]}>REPS</Text>
            </View>
            <View style={{ width: 44 }} />
          </View>

          {/* Sets */}
          {we.sets.map((set, idx) => {
            const nextSet = we.sets[idx + 1];
            const isDropConnector = set.setType === 'drop' && nextSet?.setType === 'drop';
            return (
              <View key={set.id}>
                <SetRow
                  set={set}
                  position={idx}
                  onComplete={() => completeSet(we.id, set.id, we.exerciseId)}
                  onUncomplete={() => uncompleteSet(we.id, set.id)}
                  onUpdateReps={(reps) => updateSet(we.id, set.id, { reps })}
                  onUpdateWeight={(weight) => updateSet(we.id, set.id, { weight })}
                  onUpdateSetType={(setType) => updateSet(we.id, set.id, { setType })}
                  onDelete={() => deleteSet(we.id, set.id)}
                />
                {isDropConnector && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing[2], paddingVertical: 2 }}>
                    <View style={{ width: 34, alignItems: 'center' }}>
                      <View style={{ width: 1.5, height: 8, backgroundColor: '#38BDF8' + '60' }} />
                    </View>
                    <View style={{ flex: 1, height: 1, backgroundColor: '#38BDF8' + '30', marginLeft: spacing[2] }} />
                    <Text style={{ color: '#38BDF8', fontSize: 9, fontWeight: '700', letterSpacing: 0.5, marginHorizontal: spacing[2] }}>
                      ↓ DROP
                    </Text>
                    <View style={{ flex: 1, height: 1, backgroundColor: '#38BDF8' + '30' }} />
                  </View>
                )}
              </View>
            );
          })}

          {/* Add set */}
          <TouchableOpacity
            onPress={() => addSet(we.id)}
            style={{
              marginTop: spacing[2],
              paddingVertical: spacing[2],
              borderRadius: borderRadius.md,
              borderWidth: 1.5,
              borderColor: colors.border,
              borderStyle: 'dashed',
              alignItems: 'center',
              minHeight: 44,
              justifyContent: 'center',
            }}
          >
            <Text style={[typography.labelMedium, { color: colors.textSecondary }]}>+ Add Set</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
