import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '../../../core/hooks/useTheme';
import { WorkoutExercise } from '../types/workout.types';
import { SetRow } from './SetRow';
import { useActiveWorkout } from '../hooks/useActiveWorkout';
import { useSettingsStore } from '../../../core/store';
import { getDatabase } from '../../../core/database/db';

interface PrevSet { weight: number | null; reps: number | null }

interface ExerciseCardProps {
  workoutExercise: WorkoutExercise;
  exerciseName: string;
  /** Pass the next exercise's id so we can offer "Superset with next" */
  nextExerciseId?: number;
  /** True when this exercise already shares a superset with the next one */
  isSupersetWithNext?: boolean;
}

export function ExerciseCard({
  workoutExercise: we,
  exerciseName,
  nextExerciseId,
  isSupersetWithNext,
}: ExerciseCardProps) {
  const { colors, typography, spacing, borderRadius, shadows } = useTheme();
  const weightUnit = useSettingsStore((s) => s.weightUnit);
  const [collapsed, setCollapsed] = useState(false);
  const [prevSets, setPrevSets] = useState<PrevSet[]>([]);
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
            <Text style={[typography.caption, { color: colors.textTertiary }]}>
              {completedCount}/{we.sets.length} sets complete
            </Text>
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
            }}
          >
            <Text style={{ color: inSuperset ? '#4ECDC4' : colors.textTertiary, fontSize: 10, fontWeight: '700' }}>
              SS
            </Text>
          </TouchableOpacity>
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
          {/* Previous performance hint */}
          {prevSets.length > 0 && (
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
              <Text style={[typography.labelSmall, { color: colors.textTertiary, marginBottom: 2 }]}>
                Last session
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                {prevSets.map((ps, i) =>
                  `${ps.weight != null ? `${ps.weight} ${weightUnit}` : '—'} × ${ps.reps != null ? ps.reps : '—'}${i < prevSets.length - 1 ? '  ·  ' : ''}`
                ).join('')}
              </Text>
            </View>
          )}

          {/* Column headers */}
          <View style={{ flexDirection: 'row', paddingHorizontal: spacing[2], marginBottom: spacing[1], gap: spacing[2] }}>
            <View style={{ width: 28 }} />
            <View style={{ width: 28, alignItems: 'center' }}>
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
          {we.sets.map((set, idx) => (
            <SetRow
              key={set.id}
              set={set}
              position={idx}
              onComplete={() => completeSet(we.id, set.id, we.exerciseId)}
              onUncomplete={() => uncompleteSet(we.id, set.id)}
              onUpdateReps={(reps) => updateSet(we.id, set.id, { reps })}
              onUpdateWeight={(weight) => updateSet(we.id, set.id, { weight })}
              onUpdateSetType={(setType) => updateSet(we.id, set.id, { setType })}
              onDelete={() => deleteSet(we.id, set.id)}
            />
          ))}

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
