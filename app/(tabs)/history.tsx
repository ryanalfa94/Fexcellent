import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert, Share } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  startOfMonth, endOfMonth, eachDayOfInterval,
  format, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek,
} from 'date-fns';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/core/hooks/useTheme';
import { WorkoutRepository } from '../../src/core/database/repositories/WorkoutRepository';
import { getDatabase } from '../../src/core/database/db';
import { formatWorkoutDuration } from '../../src/core/utils/formatters';
import { ms } from '../../src/core/utils/responsive';

const workoutRepo = new WorkoutRepository();

const TYPE_COLORS: Record<string, string> = {
  push: '#F97316', pull: '#4ECDC4', legs: '#A78BFA',
  upper: '#FFD60A', lower: '#FF6B35', full_body: '#FF4757',
  cardio: '#4ECDC4', custom: '#9CA3AF',
};

interface WorkoutSummary {
  id: number;
  name: string;
  type: string;
  startedAt: number;
  durationSeconds: number | null;
  exerciseCount: number;
}

export default function WorkoutsScreen() {
  const { colors, typography, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [workouts, setWorkouts] = useState<WorkoutSummary[]>([]);
  const [filter, setFilter] = useState('All');

  const loadMonth = useCallback((month: Date) => {
    const start = startOfMonth(month);
    const end = endOfMonth(month);
    try {
      const db = getDatabase();
      const rows = db.getAllSync<WorkoutSummary>(`
        SELECT
          ws.id, ws.name, ws.type, ws.started_at as startedAt,
          ws.duration_seconds as durationSeconds,
          COUNT(DISTINCT we.exercise_id) as exerciseCount
        FROM workout_sessions ws
        LEFT JOIN workout_exercises we ON we.workout_id = ws.id
        WHERE ws.finished_at IS NOT NULL
          AND ws.started_at >= ? AND ws.started_at <= ?
        GROUP BY ws.id
        ORDER BY ws.started_at DESC
      `, [start.getTime(), end.getTime()]);
      setWorkouts(rows);
    } catch {
      const fallback = workoutRepo.findByDateRange(start.getTime(), end.getTime());
      setWorkouts(fallback.map((w) => ({
        id: w.id, name: w.name, type: w.type,
        startedAt: w.startedAt, durationSeconds: w.durationSeconds ?? null,
        exerciseCount: 0,
      })));
    }
  }, []);

  useEffect(() => { loadMonth(currentMonth); }, [currentMonth, loadMonth]);

  // Dynamic filter types — only show types that actually exist this month
  const typesInMonth = ['All', ...Array.from(new Set(workouts.map((w) => w.type)))];
  const filtered = filter === 'All' ? workouts : workouts.filter((w) => w.type === filter);

  // Calendar
  const calStart = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 0 });
  const calEnd = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 0 });
  const days = eachDayOfInterval({ start: calStart, end: calEnd });

  const getWorkoutsForDay = useCallback(
    (day: Date) => workouts.filter((w) => isSameDay(new Date(w.startedAt), day)),
    [workouts]
  );

  // Month stats via real queries
  const totalDuration = workouts.reduce((s, w) => s + (w.durationSeconds ?? 0), 0);
  const totalExercises = workouts.reduce((s, w) => s + w.exerciseCount, 0);
  const durationLabel = totalDuration >= 3600
    ? `${Math.floor(totalDuration / 3600)}h ${Math.floor((totalDuration % 3600) / 60)}m`
    : `${Math.floor(totalDuration / 60)}m`;

  const typeLabel = (type: string) =>
    type.charAt(0).toUpperCase() + type.slice(1).replace('_', ' ');

  const handleExportCSV = async () => {
    try {
      const db = getDatabase();
      const rows = db.getAllSync<{
        date: string; workout: string; type: string; exercise: string;
        set_num: number; weight: number | null; reps: number | null;
        set_type: string; is_complete: number; duration: number | null;
      }>(`
        SELECT
          strftime('%Y-%m-%d', ws.started_at / 1000, 'unixepoch') as date,
          ws.name as workout,
          ws.type,
          e.name as exercise,
          s.position + 1 as set_num,
          s.weight,
          s.reps,
          s.set_type,
          s.is_complete,
          ws.duration_seconds as duration
        FROM workout_sessions ws
        JOIN workout_exercises we ON we.workout_id = ws.id
        JOIN exercises e ON e.id = we.exercise_id
        JOIN sets s ON s.workout_exercise_id = we.id
        WHERE ws.finished_at IS NOT NULL
        ORDER BY ws.started_at DESC, we.position ASC, s.position ASC
      `);

      const header = 'Date,Workout,Type,Exercise,Set #,Weight,Reps,Set Type,Completed,Duration (s)\n';
      const lines = rows.map((r) =>
        [
          r.date,
          `"${r.workout.replace(/"/g, '""')}"`,
          r.type,
          `"${r.exercise.replace(/"/g, '""')}"`,
          r.set_num,
          r.weight ?? '',
          r.reps ?? '',
          r.set_type,
          r.is_complete ? 'Yes' : 'No',
          r.duration ?? '',
        ].join(',')
      );
      const csv = header + lines.join('\n');

      await Share.share({
        message: csv,
        title: 'Flexcellent Workout Data',
      });
    } catch {
      Alert.alert('Export failed', 'Could not export workout data.');
    }
  };

  const timeAgo = (ts: number) => {
    const d = Math.floor((Date.now() - ts) / 86400000);
    if (d === 0) return 'Today';
    if (d === 1) return 'Yesterday';
    if (d < 7) return `${d}d ago`;
    return format(new Date(ts), 'MMM d');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

        {/* Header */}
        <View style={{ paddingHorizontal: spacing[5], paddingTop: insets.top + spacing[4], paddingBottom: spacing[3], flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={[typography.displaySmall, { color: colors.textPrimary, fontWeight: '700' }]}>
            Workouts
          </Text>
          <TouchableOpacity
            onPress={handleExportCSV}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={{
              paddingHorizontal: spacing[3], paddingVertical: spacing[2],
              borderRadius: 8, borderWidth: 1, borderColor: colors.border,
              backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', gap: spacing[1],
            }}
          >
            <Text style={{ fontSize: 13 }}>↑</Text>
            <Text style={[typography.labelSmall, { color: colors.textSecondary }]}>Export</Text>
          </TouchableOpacity>
        </View>

        {/* Filter chips — dynamic based on what's in the month */}
        <ScrollView
          horizontal showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: spacing[5], gap: spacing[2], paddingBottom: spacing[3] }}
        >
          {typesInMonth.map((t) => {
            const active = filter === t;
            const dotColor = t === 'All' ? colors.primary : (TYPE_COLORS[t] ?? colors.primary);
            return (
              <TouchableOpacity
                key={t}
                onPress={() => setFilter(t)}
                style={{
                  flexDirection: 'row', alignItems: 'center', gap: 6,
                  paddingHorizontal: spacing[4], paddingVertical: spacing[2],
                  borderRadius: 100,
                  backgroundColor: active ? dotColor + '20' : colors.surface,
                  borderWidth: 1,
                  borderColor: active ? dotColor : colors.border,
                  minHeight: 36,
                }}
              >
                {t !== 'All' && (
                  <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: dotColor }} />
                )}
                <Text style={[typography.labelMedium, { color: active ? dotColor : colors.textSecondary }]}>
                  {t === 'All' ? 'All' : typeLabel(t)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Calendar */}
        <View style={{
          marginHorizontal: spacing[5], marginBottom: spacing[4],
          backgroundColor: colors.surface, borderRadius: 16,
          borderWidth: 1, borderColor: colors.border, padding: spacing[4],
        }}>
          {/* Month nav */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing[3] }}>
            <TouchableOpacity
              onPress={() => setCurrentMonth((m) => subMonths(m, 1))}
              style={{ width: ms(44), height: ms(44), alignItems: 'center', justifyContent: 'center' }}
            >
              <Text style={{ color: colors.textSecondary, fontSize: ms(22, 0.3), fontWeight: '300' }}>‹</Text>
            </TouchableOpacity>
            <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '600' }]}>
              {format(currentMonth, 'MMMM yyyy')}
            </Text>
            <TouchableOpacity
              onPress={() => setCurrentMonth((m) => addMonths(m, 1))}
              style={{ width: ms(44), height: ms(44), alignItems: 'center', justifyContent: 'center' }}
            >
              <Text style={{ color: colors.textSecondary, fontSize: ms(22, 0.3), fontWeight: '300' }}>›</Text>
            </TouchableOpacity>
          </View>

          {/* Day labels */}
          <View style={{ flexDirection: 'row', marginBottom: spacing[1] }}>
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <View key={i} style={{ flex: 1, alignItems: 'center' }}>
                <Text style={[typography.caption, { color: colors.textTertiary, fontSize: 11 }]}>{d}</Text>
              </View>
            ))}
          </View>

          {/* Day grid */}
          {Array.from({ length: Math.ceil(days.length / 7) }).map((_, weekIdx) => (
            <View key={weekIdx} style={{ flexDirection: 'row' }}>
              {days.slice(weekIdx * 7, weekIdx * 7 + 7).map((day) => {
                const inMonth = day.getMonth() === currentMonth.getMonth();
                const isToday = isSameDay(day, new Date());
                const dayW = getWorkoutsForDay(day);
                const hasWorkout = dayW.length > 0;
                const primaryColor = hasWorkout ? (TYPE_COLORS[dayW[0].type] ?? colors.primary) : 'transparent';

                return (
                  <View key={day.toISOString()} style={{ flex: 1, alignItems: 'center', paddingVertical: 3 }}>
                    <View style={{
                      width: ms(32), height: ms(32), borderRadius: ms(16),
                      alignItems: 'center', justifyContent: 'center',
                      backgroundColor: hasWorkout ? primaryColor + '20' : 'transparent',
                      borderWidth: isToday ? 1.5 : 0,
                      borderColor: colors.primary,
                    }}>
                      <Text style={[typography.caption, {
                        color: !inMonth ? colors.border
                          : hasWorkout ? primaryColor
                          : isToday ? colors.primary
                          : colors.textPrimary,
                        fontWeight: hasWorkout || isToday ? '700' : '400',
                        fontSize: 12,
                      }]}>
                        {format(day, 'd')}
                      </Text>
                    </View>
                    {dayW.length > 0 && (
                      <View style={{ flexDirection: 'row', gap: 2, marginTop: 2 }}>
                        {dayW.slice(0, 3).map((w, i) => (
                          <View key={i} style={{
                            width: 4, height: 4, borderRadius: 2,
                            backgroundColor: TYPE_COLORS[w.type] ?? colors.primary,
                          }} />
                        ))}
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          ))}

          {/* Legend — only show types that appear */}
          {typesInMonth.length > 1 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[3], marginTop: spacing[3], justifyContent: 'center' }}>
              {typesInMonth.filter((t) => t !== 'All').map((t) => (
                <View key={t} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: TYPE_COLORS[t] ?? colors.primary }} />
                  <Text style={[typography.caption, { color: colors.textTertiary }]}>{typeLabel(t)}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Month summary — only show if there are workouts */}
        {workouts.length > 0 && (
          <View style={{
            marginHorizontal: spacing[5], marginBottom: spacing[4],
            backgroundColor: colors.surface, borderRadius: 16,
            borderWidth: 1, borderColor: colors.border, padding: spacing[4],
          }}>
            <Text style={[typography.labelMedium, { color: colors.textTertiary, marginBottom: spacing[3] }]}>
              {format(currentMonth, 'MMMM')}
            </Text>
            <View style={{ flexDirection: 'row' }}>
              {[
                { value: String(workouts.length), label: 'Workouts', color: colors.primary },
                { value: String(totalExercises), label: 'Exercises', color: '#4ECDC4' },
                { value: totalDuration > 0 ? durationLabel : '—', label: 'Total Time', color: '#A78BFA' },
              ].map((s) => (
                <View key={s.label} style={{ flex: 1 }}>
                  <Text style={[typography.headingMedium, { color: s.color, fontWeight: '700' }]}>{s.value}</Text>
                  <Text style={[typography.caption, { color: colors.textTertiary }]}>{s.label}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Workout list */}
        {filtered.length > 0 ? (
          <View style={{ paddingHorizontal: spacing[5], gap: spacing[3] }}>
            {filtered.map((w) => {
              const typeColor = TYPE_COLORS[w.type] ?? colors.primary;
              return (
                <TouchableOpacity
                  key={w.id}
                  onPress={() => router.push(`/workout/${w.id}`)}
                  activeOpacity={0.8}
                  style={{
                    backgroundColor: colors.surface, borderRadius: 14,
                    padding: spacing[4], borderWidth: 1, borderColor: colors.border,
                    borderLeftWidth: 3, borderLeftColor: typeColor,
                  }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <View style={{ flex: 1 }}>
                      <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '600', marginBottom: 4 }]}>
                        {w.name}
                      </Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <Text style={[typography.caption, { color: typeColor, fontWeight: '600' }]}>
                          {typeLabel(w.type)}
                        </Text>
                        {w.exerciseCount > 0 && (
                          <>
                            <Text style={[typography.caption, { color: colors.border }]}>·</Text>
                            <Text style={[typography.caption, { color: colors.textTertiary }]}>
                              {w.exerciseCount} exercise{w.exerciseCount !== 1 ? 's' : ''}
                            </Text>
                          </>
                        )}
                        {w.durationSeconds != null && w.durationSeconds > 0 && (
                          <>
                            <Text style={[typography.caption, { color: colors.border }]}>·</Text>
                            <Text style={[typography.caption, { color: colors.textTertiary }]}>
                              {formatWorkoutDuration(w.durationSeconds)}
                            </Text>
                          </>
                        )}
                      </View>
                    </View>
                    <Text style={[typography.caption, { color: colors.textTertiary, marginLeft: 8 }]}>
                      {timeAgo(w.startedAt)}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : (
          <View style={{ alignItems: 'center', paddingVertical: spacing[10], paddingHorizontal: spacing[8] }}>
            <Text style={{ fontSize: 36, marginBottom: spacing[3] }}>📭</Text>
            <Text style={[typography.bodyMedium, { color: colors.textTertiary, textAlign: 'center' }]}>
              {filter === 'All' ? 'No workouts this month' : `No ${typeLabel(filter)} workouts this month`}
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
