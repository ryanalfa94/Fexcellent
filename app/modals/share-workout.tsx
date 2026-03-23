import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, TouchableOpacity, SafeAreaView,
  ActivityIndicator, ScrollView, Alert,
} from 'react-native';
import ViewShot from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '../../src/core/hooks/useTheme';
import { useSettingsStore } from '../../src/core/store';
import { getDatabase } from '../../src/core/database/db';
import { WorkoutShareCard, ShareExercise, SharePR } from '../../src/features/workout/components/WorkoutShareCard';

interface ShareData {
  workoutName: string;
  workoutType: string;
  startedAt: number;
  durationSeconds: number | null;
  exercises: ShareExercise[];
  prs: SharePR[];
  totalVolume: number;
  completedSets: number;
}

export default function ShareWorkoutModal() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors, typography, spacing } = useTheme();
  const weightUnit = useSettingsStore((s) => s.weightUnit);
  const cardRef = useRef<ViewShot>(null);
  const [data, setData] = useState<ShareData | null>(null);
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    if (!id) return;
    const workoutId = parseInt(id, 10);
    try {
      const db = getDatabase();

      // Load session
      const session = db.getFirstSync<{
        name: string; type: string; started_at: number;
        duration_seconds: number | null;
      }>(
        'SELECT name, type, started_at, duration_seconds FROM workout_sessions WHERE id = ?',
        [workoutId]
      );
      if (!session) return;

      // Load exercises with stats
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

      // Load PRs
      const prRows = db.getAllSync<{ name: string; weight: number; reps: number }>(
        `SELECT e.name, pr.weight, pr.reps
         FROM personal_records pr
         JOIN exercises e ON e.id = pr.exercise_id
         WHERE pr.workout_session_id = ?`,
        [workoutId]
      );

      // Totals
      const totals = db.getFirstSync<{ completedSets: number; totalVolume: number }>(
        `SELECT
           SUM(CASE WHEN s.is_complete = 1 THEN 1 ELSE 0 END) as completedSets,
           COALESCE(SUM(CASE WHEN s.is_complete = 1 THEN CAST(s.weight AS REAL) * CAST(s.reps AS INTEGER) ELSE 0 END), 0) as totalVolume
         FROM workout_exercises we
         JOIN sets s ON s.workout_exercise_id = we.id
         WHERE we.workout_id = ?`,
        [workoutId]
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
      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        dialogTitle: 'Share your workout',
      });
    } catch (e) {
      Alert.alert('Error', 'Could not capture the card. Try again.');
    } finally {
      setSharing(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0A0A0A' }}>
      {/* Header */}
      <View style={{
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: spacing[5], paddingTop: spacing[4], paddingBottom: spacing[3],
        borderBottomWidth: 1, borderBottomColor: '#1F1F1F',
      }}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={[typography.bodyMedium, { color: '#6B7280' }]}>Close</Text>
        </TouchableOpacity>
        <Text style={[typography.bodyMedium, { color: '#FFFFFF', fontWeight: '700' }]}>Share Workout</Text>
        <View style={{ width: 44 }} />
      </View>

      {!data ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color="#39E87A" />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Card preview */}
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
              />
            </ViewShot>
          </View>

          <Text style={{
            color: '#4B5563',
            fontSize: 12,
            textAlign: 'center',
            marginTop: spacing[3],
            letterSpacing: 0.3,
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
          backgroundColor: '#0A0A0A',
          borderTopWidth: 1,
          borderTopColor: '#1F1F1F',
        }}>
          <TouchableOpacity
            onPress={handleShare}
            disabled={sharing}
            style={{
              backgroundColor: '#39E87A',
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
            <Text style={{
              color: '#000000',
              fontSize: 16,
              fontWeight: '800',
              letterSpacing: 0.5,
            }}>
              {sharing ? 'Preparing…' : 'Share Card'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}
