import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, TouchableOpacity,
  ActivityIndicator, ScrollView, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ViewShot from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '../../src/core/hooks/useTheme';
import { useSettingsStore } from '../../src/core/store';
import { getDatabase } from '../../src/core/database/db';
import { WorkoutShareCard, ShareExercise, SharePR } from '../../src/features/workout/components/WorkoutShareCard';
import { ms } from '../../src/core/utils/responsive';

interface ShareData {
  workoutName: string;
  workoutType: string;
  startedAt: number;
  durationSeconds: number | null;
  exercises: ShareExercise[];
  prs: SharePR[];
  totalVolume: number;
  completedSets: number;
  muscleGroups: string[];
  weeklyVolume: number;
}

export default function ShareWorkoutModal() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors, typography, spacing } = useTheme();
  const weightUnit = useSettingsStore((s) => s.weightUnit);
  const weeklyVolumeGoal = useSettingsStore((s) => s.weeklyVolumeGoal);
  const firstDayOfWeek = useSettingsStore((s) => s.firstDayOfWeek);
  const cardRef = useRef<ViewShot>(null);
  const [data, setData] = useState<ShareData | null>(null);
  const [sharing, setSharing] = useState(false);
  const [gender, setGender] = useState<'male' | 'female'>('male');

  useEffect(() => {
    if (!id) return;
    const workoutId = parseInt(id, 10);
    try {
      const db = getDatabase();

      const session = db.getFirstSync<{
        name: string; type: string; started_at: number;
        duration_seconds: number | null;
      }>(
        'SELECT name, type, started_at, duration_seconds FROM workout_sessions WHERE id = ?',
        [workoutId]
      );
      if (!session) return;

      const exRows = db.getAllSync<{
        name: string;
        completedSets: number;
        totalSets: number;
        topWeight: number | null;
        topReps: number | null;
      }>(
        `SELECT e.name,
                SUM(CASE WHEN s.is_complete = 1 THEN 1 ELSE 0 END) as completedSets,
                COUNT(s.id) as totalSets,
                MAX(CASE WHEN s.is_complete = 1 THEN s.weight END) as topWeight,
                MAX(CASE WHEN s.is_complete = 1 THEN s.reps END) as topReps
         FROM workout_exercises we
         JOIN exercises e ON e.id = we.exercise_id
         LEFT JOIN sets s ON s.workout_exercise_id = we.id
         WHERE we.workout_id = ?
         GROUP BY we.id, e.name
         ORDER BY we.position ASC`,
        [workoutId]
      );

      const prRows = db.getAllSync<{ name: string; weight: number; reps: number }>(
        `SELECT e.name, pr.weight, pr.reps
         FROM personal_records pr
         JOIN exercises e ON e.id = pr.exercise_id
         WHERE pr.workout_session_id = ?`,
        [workoutId]
      );

      const totals = db.getFirstSync<{ completedSets: number; totalVolume: number }>(
        `SELECT
           SUM(CASE WHEN s.is_complete = 1 THEN 1 ELSE 0 END) as completedSets,
           COALESCE(SUM(CASE WHEN s.is_complete = 1 AND s.set_type = 'working' THEN CAST(s.weight AS REAL) * CAST(s.reps AS INTEGER) ELSE 0 END), 0) as totalVolume
         FROM workout_exercises we
         JOIN sets s ON s.workout_exercise_id = we.id
         WHERE we.workout_id = ?`,
        [workoutId]
      );

      // Collect distinct muscle groups from this workout's exercises
      const muscleRows = db.getAllSync<{ muscle_group: string }>(
        `SELECT DISTINCT e.muscle_group
         FROM workout_exercises we
         JOIN exercises e ON e.id = we.exercise_id
         WHERE we.workout_id = ?`,
        [workoutId]
      );

      // Weekly volume: sum of completed set volume for all finished workouts this week
      const now = new Date();
      const dayOfWeek = now.getDay(); // 0=Sun, 1=Mon ... 6=Sat
      const daysFromStart = (dayOfWeek - firstDayOfWeek + 7) % 7;
      const weekStart = new Date(now);
      weekStart.setHours(0, 0, 0, 0);
      weekStart.setDate(now.getDate() - daysFromStart);
      const weekStartMs = weekStart.getTime();

      const weeklyRow = db.getFirstSync<{ weeklyVolume: number }>(
        `SELECT COALESCE(SUM(CASE WHEN s.is_complete = 1 AND s.set_type = 'working' THEN CAST(s.weight AS REAL) * CAST(s.reps AS INTEGER) ELSE 0 END), 0) as weeklyVolume
         FROM workout_sessions ws
         JOIN workout_exercises we ON we.workout_id = ws.id
         JOIN sets s ON s.workout_exercise_id = we.id
         WHERE ws.finished_at IS NOT NULL
           AND ws.started_at >= ?`,
        [weekStartMs]
      );

      setData({
        workoutName: session.name,
        workoutType: session.type,
        startedAt: session.started_at,
        durationSeconds: session.duration_seconds,
        exercises: exRows,
        prs: prRows,
        totalVolume: totals?.totalVolume ?? 0,
        completedSets: totals?.completedSets ?? 0,
        muscleGroups: muscleRows.map((r) => r.muscle_group),
        weeklyVolume: weeklyRow?.weeklyVolume ?? 0,
      });
    } catch (e) {
      console.error('Share load error:', e);
    }
  }, [id]);

  const handleShare = async () => {
    if (!cardRef.current) return;
    setSharing(true);
    try {
      const uri = await (cardRef.current as any).capture();
      const canShare = await Sharing.isAvailableAsync();
      if (!canShare) {
        Alert.alert('Sharing not available', 'Your device does not support sharing.');
        return;
      }
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Share your workout' });
    } catch {
      Alert.alert('Error', 'Could not capture the card. Try again.');
    } finally {
      setSharing(false);
    }
  };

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
        <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '700' }]}>Share Workout</Text>

        {/* Gender toggle — outside ViewShot so it doesn't appear on card */}
        <View style={{ flexDirection: 'row', borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: colors.border }}>
          {(['male', 'female'] as const).map((g) => (
            <TouchableOpacity
              key={g}
              onPress={() => setGender(g)}
              style={{
                paddingHorizontal: 10,
                paddingVertical: 5,
                backgroundColor: gender === g ? '#F97316' : 'transparent',
              }}
            >
              <Text style={{ fontSize: 13, color: gender === g ? '#FFFFFF' : colors.textTertiary, fontWeight: '700' }}>
                {g === 'male' ? '♂' : '♀'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {!data ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color="#F97316" />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
          <View style={{ marginTop: spacing[4] }}>
            <ViewShot ref={cardRef} options={{ format: 'png', quality: 1.0 }}>
              <WorkoutShareCard
                workoutName={data.workoutName}
                workoutType={data.workoutType}
                startedAt={data.startedAt}
                durationSeconds={data.durationSeconds}
                exercises={data.exercises}
                prs={data.prs}
                weightUnit={weightUnit}
                totalVolume={data.totalVolume}
                completedSets={data.completedSets}
                muscleGroups={data.muscleGroups}
                gender={gender}
                weeklyVolume={data.weeklyVolume}
                weeklyVolumeGoal={weeklyVolumeGoal}
              />
            </ViewShot>
          </View>

          <Text style={{
            color: colors.textTertiary, fontSize: 12, textAlign: 'center',
            marginTop: spacing[3], letterSpacing: 0.3,
          }}>
            Share this card to Instagram, WhatsApp, or anywhere
          </Text>
        </ScrollView>
      )}

      {/* Bottom action */}
      {data && (
        <View style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          padding: spacing[5],
          backgroundColor: colors.background,
          borderTopWidth: 1,
          borderTopColor: colors.border,
        }}>
          <TouchableOpacity
            onPress={handleShare}
            disabled={sharing}
            style={{
              backgroundColor: '#F97316',
              borderRadius: 16,
              paddingVertical: spacing[4],
              alignItems: 'center',
              flexDirection: 'row',
              justifyContent: 'center',
              gap: spacing[2],
            }}
          >
            {sharing ? (
              <ActivityIndicator color="#000" size="small" />
            ) : (
              <Text style={{ fontSize: 18 }}>↑</Text>
            )}
            <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '800', letterSpacing: 0.5 }}>
              {sharing ? 'Preparing…' : 'Share Card'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}
