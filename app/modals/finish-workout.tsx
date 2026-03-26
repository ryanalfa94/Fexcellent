import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/core/hooks/useTheme';
import { useSettingsStore } from '../../src/core/store';
import { getDatabase } from '../../src/core/database/db';
import { TemplateRepository } from '../../src/core/database/repositories/TemplateRepository';
import { ExerciseRepository } from '../../src/core/database/repositories/ExerciseRepository';
import { SetRepository } from '../../src/core/database/repositories/SetRepository';
import { formatWorkoutDuration } from '../../src/core/utils/formatters';

const templateRepo = new TemplateRepository();
const exerciseRepo = new ExerciseRepository();
const setRepo = new SetRepository();

interface PR { exerciseName: string; weight: number; reps: number }

interface WorkoutStats {
  id: number;
  name: string;
  durationSeconds: number | null;
  exerciseCount: number;
  completedSets: number;
  totalVolume: number;
}

export default function FinishWorkoutModal() {
  const router = useRouter();
  const { colors, typography, spacing } = useTheme();
  const weightUnit = useSettingsStore((s) => s.weightUnit);
  const [stats, setStats] = useState<WorkoutStats | null>(null);
  const [prs, setPrs] = useState<PR[]>([]);
  const [saving, setSaving] = useState(false);
  const [routineName, setRoutineName] = useState('');
  const [showRoutineInput, setShowRoutineInput] = useState(false);

  useEffect(() => {
    try {
      const db = getDatabase();
      const row = db.getFirstSync<{
        id: number; name: string; duration_seconds: number | null;
        exerciseCount: number; completedSets: number; totalVolume: number;
      }>(
        `SELECT ws.id, ws.name, ws.duration_seconds,
                COUNT(DISTINCT we.exercise_id) as exerciseCount,
                SUM(CASE WHEN s.is_complete = 1 THEN 1 ELSE 0 END) as completedSets,
                COALESCE(SUM(CASE WHEN s.is_complete = 1 AND s.set_type = 'working' THEN CAST(s.weight AS REAL) * CAST(s.reps AS INTEGER) ELSE 0 END), 0) as totalVolume
         FROM workout_sessions ws
         LEFT JOIN workout_exercises we ON we.workout_id = ws.id
         LEFT JOIN sets s ON s.workout_exercise_id = we.id
         WHERE ws.finished_at IS NOT NULL
         GROUP BY ws.id
         ORDER BY ws.finished_at DESC
         LIMIT 1`
      );
      if (row) {
        setStats({
          id: row.id,
          name: row.name,
          durationSeconds: row.duration_seconds,
          exerciseCount: row.exerciseCount,
          completedSets: row.completedSets,
          totalVolume: row.totalVolume,
        });
        setRoutineName(row.name);

        // Load PRs from this session
        const prRows = db.getAllSync<{ name: string; weight: number; reps: number }>(
          `SELECT e.name, pr.weight, pr.reps
           FROM personal_records pr
           JOIN exercises e ON e.id = pr.exercise_id
           WHERE pr.workout_session_id = ?
           ORDER BY pr.achieved_at ASC`,
          [row.id]
        );
        setPrs(prRows.map((r) => ({ exerciseName: r.name, weight: r.weight, reps: r.reps })));
      }
    } catch { /* no stats */ }
  }, []);

  const handleSaveAsRoutine = () => {
    if (!stats) return;
    if (!routineName.trim()) {
      Alert.alert('Name required', 'Please enter a name for your routine.');
      return;
    }

    setSaving(true);
    try {
      const now = Date.now();
      const template = templateRepo.create({
        name: routineName.trim(),
        useCount: 0,
        createdAt: now,
        updatedAt: now,
      });

      // Copy exercises from the finished workout
      const workoutExercises = exerciseRepo.findWorkoutExercisesByWorkout(stats.id);
      workoutExercises.forEach((we, position) => {
        const sets = setRepo.findByWorkoutExercise(we.id).filter((s) => s.isComplete);
        templateRepo.addExercise({
          templateId: template.id,
          exerciseId: we.exerciseId,
          position,
          defaultSets: Math.max(sets.length, 1),
          defaultReps: sets[0]?.reps,
          defaultWeight: sets[0]?.weight,
        });
      });

      Alert.alert('Saved!', `"${routineName.trim()}" saved to Routines.`, [
        { text: 'OK', onPress: () => { setShowRoutineInput(false); } },
      ]);
    } catch {
      Alert.alert('Error', 'Could not save routine.');
    } finally {
      setSaving(false);
    }
  };

  const fmtVol = (v: number) => Math.round(v).toLocaleString();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ padding: spacing[6], gap: spacing[5] }}>
        {/* Title */}
        <View style={{ alignItems: 'center', gap: spacing[2] }}>
          <Text style={{ fontSize: 52 }}>🎉</Text>
          <Text style={[typography.displaySmall, { color: colors.textPrimary, fontWeight: '700', textAlign: 'center' }]}>
            Workout Complete
          </Text>
          {stats && (
            <Text style={[typography.bodyMedium, { color: colors.textTertiary, textAlign: 'center' }]}>
              {stats.name}
            </Text>
          )}
        </View>

        {/* Stats */}
        {stats && (
          <View style={{
            backgroundColor: colors.surface, borderRadius: 16,
            borderWidth: 1, borderColor: colors.border,
            flexDirection: 'row',
          }}>
            {[
              {
                value: stats.durationSeconds ? formatWorkoutDuration(stats.durationSeconds) : '—',
                label: 'Duration',
                color: colors.primary,
              },
              {
                value: String(stats.exerciseCount),
                label: 'Exercises',
                color: '#4ECDC4',
              },
              {
                value: String(stats.completedSets),
                label: 'Sets',
                color: '#A78BFA',
              },
              {
                value: stats.totalVolume > 0 ? `${fmtVol(stats.totalVolume)} ${weightUnit}` : '—',
                label: 'Volume',
                color: '#FF6B35',
              },
            ].map((s, i) => (
              <View
                key={s.label}
                style={{
                  flex: 1, alignItems: 'center', paddingVertical: spacing[4],
                  borderRightWidth: i < 3 ? 1 : 0, borderRightColor: colors.border,
                }}
              >
                <Text style={[typography.headingSmall, { color: s.color, fontWeight: '700', fontSize: 18 }]}>
                  {s.value}
                </Text>
                <Text style={[typography.caption, { color: colors.textTertiary, marginTop: 2 }]}>
                  {s.label}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Personal Records */}
        {prs.length > 0 && (
          <View style={{
            backgroundColor: colors.surface, borderRadius: 16,
            borderWidth: 1, borderColor: colors.primary + '40',
            padding: spacing[4], gap: spacing[2],
          }}>
            <Text style={[typography.labelMedium, { color: colors.primary, fontWeight: '700' }]}>
              🏆  New Personal Records
            </Text>
            {prs.map((pr, i) => (
              <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={[typography.bodySmall, { color: colors.textPrimary, flex: 1 }]} numberOfLines={1}>
                  {pr.exerciseName}
                </Text>
                <Text style={[typography.bodySmall, { color: colors.primary, fontWeight: '600' }]}>
                  {pr.weight} × {pr.reps}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Share */}
        {stats && (
          <TouchableOpacity
            onPress={() => router.push(`/modals/share-workout?id=${stats.id}`)}
            style={{
              paddingVertical: spacing[4],
              borderRadius: 14,
              backgroundColor: colors.primary,
              alignItems: 'center',
              flexDirection: 'row',
              justifyContent: 'center',
              gap: spacing[2],
            }}
          >
            <Text style={{ fontSize: 18 }}>↑</Text>
            <Text style={{ color: colors.primaryForeground, fontSize: 15, fontWeight: '800', letterSpacing: 0.5 }}>
              Share Workout Card
            </Text>
          </TouchableOpacity>
        )}

        {/* Save as Routine */}
        {stats && !showRoutineInput && (
          <TouchableOpacity
            onPress={() => setShowRoutineInput(true)}
            style={{
              paddingVertical: spacing[4],
              borderRadius: 14,
              borderWidth: 1,
              borderColor: colors.primary,
              backgroundColor: colors.primary + '15',
              alignItems: 'center',
            }}
          >
            <Text style={[typography.labelMedium, { color: colors.primary, fontWeight: '600' }]}>
              📋  Save as Routine
            </Text>
          </TouchableOpacity>
        )}

        {showRoutineInput && (
          <View style={{
            backgroundColor: colors.surface, borderRadius: 14,
            borderWidth: 1, borderColor: colors.border, padding: spacing[4],
            gap: spacing[3],
          }}>
            <Text style={[typography.labelMedium, { color: colors.textPrimary, fontWeight: '600' }]}>
              Save as Routine
            </Text>
            <TextInput
              value={routineName}
              onChangeText={setRoutineName}
              placeholder="Routine name"
              placeholderTextColor={colors.textTertiary}
              style={[typography.bodyMedium, {
                color: colors.textPrimary,
                backgroundColor: colors.surfaceElevated,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: colors.border,
                paddingHorizontal: spacing[3],
                paddingVertical: spacing[3],
                minHeight: 44,
              }]}
            />
            <View style={{ flexDirection: 'row', gap: spacing[3] }}>
              <TouchableOpacity
                onPress={() => setShowRoutineInput(false)}
                style={{
                  flex: 1, paddingVertical: spacing[3], borderRadius: 10,
                  borderWidth: 1, borderColor: colors.border, alignItems: 'center',
                }}
              >
                <Text style={[typography.labelMedium, { color: colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSaveAsRoutine}
                disabled={saving}
                style={{
                  flex: 1, paddingVertical: spacing[3], borderRadius: 10,
                  backgroundColor: colors.primary, alignItems: 'center',
                }}
              >
                <Text style={[typography.labelMedium, { color: colors.primaryForeground, fontWeight: '700' }]}>
                  {saving ? 'Saving…' : 'Save'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Back to home */}
        <TouchableOpacity
          onPress={() => router.replace('/')}
          style={{
            paddingVertical: spacing[4],
            borderRadius: 14,
            backgroundColor: colors.primary,
            alignItems: 'center',
          }}
        >
          <Text style={[typography.labelLarge, { color: colors.primaryForeground, fontWeight: '700' }]}>
            Back to Home
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
