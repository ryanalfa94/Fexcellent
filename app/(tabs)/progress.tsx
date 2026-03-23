import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, SafeAreaView, Dimensions } from 'react-native';
import { startOfWeek, endOfWeek, subWeeks, format, eachDayOfInterval, isSameDay, startOfDay } from 'date-fns';
import { useTheme } from '../../src/core/hooks/useTheme';
import { useSettingsStore } from '../../src/core/store';
import { WorkoutRepository } from '../../src/core/database/repositories/WorkoutRepository';
import { getDatabase } from '../../src/core/database/db';

const workoutRepo = new WorkoutRepository();
const SCREEN_W = Dimensions.get('window').width;
const CHART_W = SCREEN_W - 64;

interface WeekVolume { label: string; volume: number }

function StatCard({
  icon, value, label, color,
}: { icon: string; value: string; label: string; color: string }) {
  const { colors, typography, spacing } = useTheme();
  return (
    <View style={{
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: spacing[4],
      borderWidth: 1,
      borderColor: colors.border,
    }}>
      <Text style={{ fontSize: 22, marginBottom: spacing[2] }}>{icon}</Text>
      <Text style={[typography.headingMedium, { color, fontWeight: '700', fontSize: 24 }]}>{value}</Text>
      <Text style={[typography.caption, { color: colors.textTertiary, marginTop: 2 }]}>{label}</Text>
    </View>
  );
}

function SimpleBarChart({
  data, color, height = 120,
}: { data: { label: string; value: number }[]; color: string; height?: number }) {
  const { colors, typography } = useTheme();
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: height + 24, gap: 6 }}>
      {data.map((d, i) => (
        <View key={i} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: height + 24 }}>
          <View
            style={{
              width: '100%',
              height: Math.max(4, (d.value / max) * height),
              backgroundColor: color,
              borderRadius: 4,
              opacity: d.value === 0 ? 0.2 : 1,
            }}
          />
          <Text style={[typography.caption, { color: colors.textTertiary, marginTop: 4, fontSize: 10 }]}>
            {d.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

export default function ProgressScreen() {
  const { colors, typography, spacing } = useTheme();
  const { weightUnit, weeklyGoal } = useSettingsStore((s) => s);
  const [stats, setStats] = useState({
    thisWeek: 0, streak: 0, total: 0, weeklyVolume: 0,
  });
  const [weeklyActivity, setWeeklyActivity] = useState<{ label: string; value: number }[]>([]);
  const [volumeTrend, setVolumeTrend] = useState<WeekVolume[]>([]);

  useEffect(() => {
    const total = workoutRepo.countAll();

    const now = new Date();
    const weekStart = startOfWeek(now, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(now, { weekStartsOn: 1 });
    const thisWeekWorkouts = workoutRepo.findByDateRange(weekStart.getTime(), weekEnd.getTime());

    // Weekly activity (Mon–Sun)
    const days = eachDayOfInterval({ start: weekStart, end: weekEnd });
    const activity = days.map((d) => ({
      label: format(d, 'EEE').slice(0, 1),
      value: thisWeekWorkouts.filter((w) => isSameDay(new Date(w.startedAt), d)).length,
    }));
    setWeeklyActivity(activity);

    // Streak: count consecutive days back from today with workouts
    let streak = 0;
    let check = startOfDay(now);
    const allWorkouts = workoutRepo.findCompleted(200);
    while (true) {
      const had = allWorkouts.some((w) => isSameDay(new Date(w.startedAt), check));
      if (!had) break;
      streak++;
      check = new Date(check.getTime() - 86400000);
    }

    // Weekly volume (last 6 weeks) with real date labels
    let totalWeekVol = 0;
    try {
      const db = getDatabase();
      const weekVols: WeekVolume[] = [];
      for (let i = 5; i >= 0; i--) {
        const wStart = startOfWeek(subWeeks(now, i), { weekStartsOn: 1 });
        const wEnd = endOfWeek(subWeeks(now, i), { weekStartsOn: 1 });
        const result = db.getFirstSync<{ volume: number }>(
          `SELECT COALESCE(SUM(CAST(s.weight AS REAL) * CAST(s.reps AS INTEGER)), 0) as volume
           FROM workout_sessions ws
           JOIN workout_exercises we ON we.workout_id = ws.id
           JOIN sets s ON s.workout_exercise_id = we.id
           WHERE ws.started_at >= ? AND ws.started_at <= ? AND s.is_complete = 1`,
          [wStart.getTime(), wEnd.getTime()]
        );
        const vol = result?.volume ?? 0;
        if (i === 0) totalWeekVol = vol;
        weekVols.push({ label: format(wStart, 'MMM d'), volume: vol });
      }
      setVolumeTrend(weekVols);
    } catch { /* no data */ }

    setStats({ thisWeek: thisWeekWorkouts.length, streak, total, weeklyVolume: totalWeekVol });
  }, []);

  const fmtVol = (v: number) =>
    v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(Math.round(v));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Header */}
        <View style={{ paddingHorizontal: spacing[5], paddingTop: spacing[4], paddingBottom: spacing[2] }}>
          <Text style={[typography.displaySmall, { color: colors.textPrimary, fontWeight: '700' }]}>Progress</Text>
        </View>

        <View style={{ paddingHorizontal: spacing[5], gap: spacing[4] }}>
          {/* Stats 2x2 */}
          <View style={{ flexDirection: 'row', gap: spacing[3] }}>
            <StatCard icon="🏋️" value={`${stats.thisWeek} / ${weeklyGoal}`} label="This Week" color={colors.primary} />
            <StatCard icon="🔥" value={`${stats.streak}d`} label="Streak" color="#FF6B35" />
          </View>
          <View style={{ flexDirection: 'row', gap: spacing[3] }}>
            <StatCard icon="🏆" value={String(stats.total)} label="Total Workouts" color="#A78BFA" />
            <StatCard icon="📈" value={`${fmtVol(stats.weeklyVolume)} ${weightUnit}`} label="Weekly Volume" color="#4ECDC4" />
          </View>

          {/* This Week's Activity */}
          <View style={{
            backgroundColor: colors.surface,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: colors.border,
            padding: spacing[4],
          }}>
            <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '600', marginBottom: spacing[3] }]}>
              This Week
            </Text>
            <SimpleBarChart data={weeklyActivity} color={colors.primary} height={100} />
          </View>

          {/* Weekly Volume Trend */}
          {volumeTrend.some((v) => v.volume > 0) && (
            <View style={{
              backgroundColor: colors.surface,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: colors.border,
              padding: spacing[4],
            }}>
              <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '600', marginBottom: spacing[3] }]}>
                Volume Trend
              </Text>
              <SimpleBarChart
                data={volumeTrend.map((v) => ({ label: v.label, value: v.volume }))}
                color="#4ECDC4"
                height={100}
              />
            </View>
          )}

          {stats.total === 0 && (
            <View style={{ alignItems: 'center', paddingVertical: spacing[10] }}>
              <Text style={{ fontSize: 48, marginBottom: spacing[3] }}>📊</Text>
              <Text style={[typography.bodyMedium, { color: colors.textTertiary, textAlign: 'center' }]}>
                Log workouts to see your progress here
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
