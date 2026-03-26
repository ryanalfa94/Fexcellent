import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  startOfWeek, eachDayOfInterval, endOfWeek, isSameDay, format,
  startOfDay, subDays, startOfMonth, endOfMonth,
} from 'date-fns';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/core/hooks/useTheme';
import { useActiveWorkout } from '../../src/features/workout/hooks/useActiveWorkout';
import { useSettingsStore } from '../../src/core/store';
import { WorkoutRepository } from '../../src/core/database/repositories/WorkoutRepository';
import { TemplateRepository } from '../../src/core/database/repositories/TemplateRepository';
import { UserRepository } from '../../src/core/database/repositories/UserRepository';
import { WorkoutSession } from '../../src/features/workout/types/workout.types';
import { getDatabase } from '../../src/core/database/db';
import { formatWorkoutDuration } from '../../src/core/utils/formatters';
import { ms } from '../../src/core/utils/responsive';

const workoutRepo = new WorkoutRepository();
const templateRepo = new TemplateRepository();
const userRepo = new UserRepository();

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
  volume: number;
}

function formatElapsed(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function fmtVol(v: number) {
  return Math.round(v).toLocaleString();
}

export default function HomeScreen() {
  const { colors, typography, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { activeWorkout, startWorkout, discardWorkout } = useActiveWorkout();
  const { weeklyGoal, firstDayOfWeek, weightUnit } = useSettingsStore((s) => s);

  const [recentWorkouts, setRecentWorkouts] = useState<WorkoutSummary[]>([]);
  const [weekWorkouts, setWeekWorkouts] = useState<WorkoutSession[]>([]);
  const [monthDots, setMonthDots] = useState<{ date: number; type: string }[]>([]);
  const [streak, setStreak] = useState(0);
  const [templateCount, setTemplateCount] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [avatarUri, setAvatarUri] = useState('🐼');
  const [userName, setUserName] = useState('');

  // Elapsed timer
  useEffect(() => {
    if (!activeWorkout) { setElapsed(0); return; }
    const tick = () => setElapsed(Math.floor((Date.now() - activeWorkout.startedAt) / 1000));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [activeWorkout]);

  const loadData = useCallback(() => {
    const user = userRepo.getOrCreate();
    setAvatarUri(user.avatarUri || '🐼');
    setUserName(user.displayName || '');

    const weekStartsOn = firstDayOfWeek as 0|1|2|3|4|5|6;
    const weekStart = startOfWeek(new Date(), { weekStartsOn });
    const weekEnd = endOfWeek(new Date(), { weekStartsOn });

    const thisWeek = workoutRepo.findByDateRange(weekStart.getTime(), weekEnd.getTime());
    setWeekWorkouts(thisWeek);

    // Streak
    const allCompleted = workoutRepo.findCompleted(200);
    let s = 0;
    let check = startOfDay(new Date());
    while (true) {
      const hit = allCompleted.some((w) => isSameDay(new Date(w.startedAt), check));
      if (!hit) break;
      s++;
      check = subDays(check, 1);
    }
    setStreak(s);

    // Recent workouts with volume
    try {
      const db = getDatabase();
      const rows = db.getAllSync<WorkoutSummary>(`
        SELECT
          ws.id, ws.name, ws.type, ws.started_at as startedAt,
          ws.duration_seconds as durationSeconds,
          COUNT(DISTINCT we.exercise_id) as exerciseCount,
          COALESCE(SUM(CASE WHEN s.is_complete = 1 AND s.set_type = 'working' THEN CAST(s.weight AS REAL) * CAST(s.reps AS INTEGER) ELSE 0 END), 0) as volume
        FROM workout_sessions ws
        LEFT JOIN workout_exercises we ON we.workout_id = ws.id
        LEFT JOIN sets s ON s.workout_exercise_id = we.id
        WHERE ws.finished_at IS NOT NULL
        GROUP BY ws.id
        ORDER BY ws.started_at DESC
        LIMIT 12
      `);
      setRecentWorkouts(rows);

      // Month dots for calendar
      const mStart = startOfMonth(new Date());
      const mEnd = endOfMonth(new Date());
      const dotRows = db.getAllSync<{ startedAt: number; type: string }>(
        `SELECT started_at as startedAt, type FROM workout_sessions
         WHERE finished_at IS NOT NULL AND started_at >= ? AND started_at <= ?
         ORDER BY started_at ASC`,
        [mStart.getTime(), mEnd.getTime()]
      );
      setMonthDots(dotRows.map((r) => ({ date: r.startedAt, type: r.type })));
    } catch {
      const fallback = workoutRepo.findCompleted(12);
      setRecentWorkouts(
        fallback.map((w) => ({
          id: w.id, name: w.name, type: w.type,
          startedAt: w.startedAt, durationSeconds: w.durationSeconds ?? null,
          exerciseCount: 0, volume: 0,
        }))
      );
    }

    setTemplateCount(templateRepo.findAll().length);
  }, [firstDayOfWeek]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleStartWorkout = () => {
    if (activeWorkout) {
      Alert.alert(
        'Workout in Progress',
        `"${activeWorkout.name}" is still going. What would you like to do?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Continue', onPress: () => router.push('/workout/active') },
          {
            text: 'Discard & New',
            style: 'destructive',
            onPress: () => { discardWorkout(); startWorkout(); router.push('/workout/active'); },
          },
        ]
      );
      return;
    }
    startWorkout();
    router.push('/workout/active');
  };

  const weekStartsOn = firstDayOfWeek === 'sunday' ? 0 : 1;
  const weekStart = startOfWeek(new Date(), { weekStartsOn });
  const weekDays = eachDayOfInterval({ start: weekStart, end: endOfWeek(new Date(), { weekStartsOn }) });
  const today = new Date();
  const workoutsThisWeek = weekWorkouts.length;

  // Mini month calendar
  const calDays = eachDayOfInterval({ start: startOfMonth(today), end: endOfMonth(today) });
  const firstDayOffset = calDays[0].getDay(); // 0=Sun
  const calGrid = Array(firstDayOffset).fill(null).concat(calDays);

  const hour = today.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>

        {/* ── Header ── */}
        <View style={{
          flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
          paddingHorizontal: spacing[5],
          paddingTop: insets.top + spacing[4],
          paddingBottom: spacing[3],
        }}>
          <View>
            <Text style={[typography.displaySmall, { color: colors.textPrimary, fontWeight: '700', lineHeight: 32 }]}>
              {userName ? `Hey, ${userName.split(' ')[0]} 👋` : 'Flexcellent'}
            </Text>
            <Text style={[typography.caption, { color: colors.textTertiary, marginTop: 1 }]}>
              {greeting} · {format(today, 'EEE, MMM d')}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/profile')}
            style={{
              width: ms(44), height: ms(44), borderRadius: ms(22),
              backgroundColor: colors.primary + '20',
              borderWidth: 1.5, borderColor: colors.primary + '50',
              alignItems: 'center', justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 22 }}>{avatarUri}</Text>
          </TouchableOpacity>
        </View>

        <View style={{ paddingHorizontal: spacing[5], gap: spacing[4] }}>

          {/* ── Active Workout Banner ── */}
          {activeWorkout && (
            <TouchableOpacity
              onPress={() => router.push('/workout/active')}
              activeOpacity={0.85}
              style={{
                backgroundColor: colors.primary + '18',
                borderRadius: 16, padding: spacing[4],
                borderWidth: 1.5, borderColor: colors.primary + '60',
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary }} />
                    <Text style={[typography.labelMedium, { color: colors.primary }]}>In Progress</Text>
                  </View>
                  <Text style={[typography.headingSmall, { color: colors.textPrimary, fontWeight: '700' }]}>
                    {activeWorkout.name}
                  </Text>
                  <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>
                    {formatElapsed(elapsed)} elapsed
                  </Text>
                </View>
                <View style={{
                  backgroundColor: colors.primary, borderRadius: 12,
                  paddingVertical: spacing[2], paddingHorizontal: spacing[4],
                }}>
                  <Text style={[typography.labelMedium, { color: colors.primaryForeground }]}>Continue</Text>
                </View>
              </View>
            </TouchableOpacity>
          )}

          {/* ── Weekly Progress ── */}
          <View style={{
            backgroundColor: colors.surface, borderRadius: 16,
            padding: spacing[4], borderWidth: 1, borderColor: colors.border,
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing[4] }}>
              <View>
                <Text style={[typography.headingMedium, { color: colors.textPrimary, fontWeight: '700' }]}>
                  {workoutsThisWeek}
                  <Text style={[typography.bodyMedium, { color: colors.textTertiary, fontWeight: '400' }]}>
                    /{weeklyGoal} this week
                  </Text>
                </Text>
              </View>
              {streak > 0 && (
                <View style={{
                  flexDirection: 'row', alignItems: 'center', gap: 4,
                  backgroundColor: '#FF6B3520', borderRadius: 20,
                  paddingVertical: 4, paddingHorizontal: 10,
                  borderWidth: 1, borderColor: '#FF6B3540',
                }}>
                  <Text style={{ fontSize: 14 }}>🔥</Text>
                  <Text style={[typography.labelMedium, { color: '#FF6B35' }]}>
                    {streak} day{streak !== 1 ? 's' : ''}
                  </Text>
                </View>
              )}
            </View>
            <View style={{
              height: 4, backgroundColor: colors.border,
              borderRadius: 2, marginBottom: spacing[4], overflow: 'hidden',
            }}>
              <View style={{
                height: 4, borderRadius: 2,
                width: `${Math.min(100, (workoutsThisWeek / weeklyGoal) * 100)}%`,
                backgroundColor: workoutsThisWeek >= weeklyGoal ? '#22C55E' : colors.primary,
              }} />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              {weekDays.map((day) => {
                const isToday = isSameDay(day, today);
                const isFuture = day > today;
                const dayW = weekWorkouts.filter((w) => isSameDay(new Date(w.startedAt), day));
                const hasWorkout = dayW.length > 0;
                const dotColor = hasWorkout ? (TYPE_COLORS[dayW[0].type] ?? colors.primary) : 'transparent';
                return (
                  <View key={day.toISOString()} style={{ alignItems: 'center', gap: 6 }}>
                    <Text style={[typography.caption, {
                      color: isToday ? colors.primary : colors.textTertiary,
                      fontWeight: isToday ? '700' : '400', fontSize: 11,
                    }]}>
                      {format(day, 'EEEEE')}
                    </Text>
                    <View style={{
                      width: ms(28), height: ms(28), borderRadius: ms(14),
                      alignItems: 'center', justifyContent: 'center',
                      backgroundColor: hasWorkout ? dotColor + '25' : 'transparent',
                      borderWidth: isToday && !hasWorkout ? 1.5 : 0,
                      borderColor: colors.primary,
                    }}>
                      {hasWorkout ? (
                        <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: dotColor }} />
                      ) : isFuture ? null : (
                        <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border }} />
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

          {/* ── Action Buttons ── */}
          <TouchableOpacity
            onPress={handleStartWorkout}
            activeOpacity={0.85}
            style={{
              backgroundColor: colors.primary, borderRadius: 16,
              paddingVertical: spacing[4] + 2, alignItems: 'center',
            }}
          >
            <Text style={[typography.labelLarge, { color: colors.primaryForeground, fontSize: 17, fontWeight: '700' }]}>
              {activeWorkout ? '+ New Workout' : 'Start Workout'}
            </Text>
          </TouchableOpacity>

          {templateCount > 0 && (
            <TouchableOpacity
              onPress={() => router.push('/(tabs)/templates')}
              activeOpacity={0.85}
              style={{
                backgroundColor: colors.surface, borderRadius: 16,
                paddingVertical: spacing[4], alignItems: 'center',
                borderWidth: 1, borderColor: colors.border,
                flexDirection: 'row', justifyContent: 'center', gap: 8,
              }}
            >
              <Text style={{ fontSize: 16 }}>📋</Text>
              <Text style={[typography.labelLarge, { color: colors.textPrimary, fontSize: 15 }]}>Use Template</Text>
              <View style={{
                backgroundColor: colors.primary + '25', borderRadius: 10,
                paddingHorizontal: 7, paddingVertical: 2,
              }}>
                <Text style={[typography.caption, { color: colors.primary, fontWeight: '700' }]}>{templateCount}</Text>
              </View>
            </TouchableOpacity>
          )}

          {/* ── Month Calendar (compact) ── */}
          {monthDots.length > 0 && (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push('/(tabs)/history')}
              style={{
                backgroundColor: colors.surface, borderRadius: 16,
                borderWidth: 1, borderColor: colors.border, padding: spacing[4],
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing[3] }}>
                <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '600' }]}>
                  {format(today, 'MMMM')}
                </Text>
                <Text style={[typography.labelSmall, { color: colors.primary }]}>
                  View full history ›
                </Text>
              </View>
              {/* Day labels */}
              <View style={{ flexDirection: 'row', marginBottom: 4 }}>
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                  <View key={i} style={{ flex: 1, alignItems: 'center' }}>
                    <Text style={[typography.caption, { color: colors.textTertiary, fontSize: 10 }]}>{d}</Text>
                  </View>
                ))}
              </View>
              {/* Calendar grid */}
              {Array.from({ length: Math.ceil(calGrid.length / 7) }).map((_, weekIdx) => (
                <View key={weekIdx} style={{ flexDirection: 'row' }}>
                  {calGrid.slice(weekIdx * 7, weekIdx * 7 + 7).map((day, di) => {
                    if (!day) return <View key={di} style={{ flex: 1 }} />;
                    const isToday = isSameDay(day, today);
                    const inMonth = day.getMonth() === today.getMonth();
                    const dotMatches = monthDots.filter((d) => isSameDay(new Date(d.date), day));
                    const hasW = dotMatches.length > 0;
                    const dotColor = hasW ? (TYPE_COLORS[dotMatches[0].type] ?? colors.primary) : 'transparent';
                    return (
                      <View key={di} style={{ flex: 1, alignItems: 'center', paddingVertical: 3 }}>
                        <View style={{
                          width: ms(26), height: ms(26), borderRadius: ms(13),
                          alignItems: 'center', justifyContent: 'center',
                          backgroundColor: hasW ? dotColor + '25' : 'transparent',
                          borderWidth: isToday ? 1.5 : 0, borderColor: colors.primary,
                        }}>
                          <Text style={[typography.caption, {
                            color: !inMonth ? colors.border
                              : hasW ? dotColor
                              : isToday ? colors.primary
                              : colors.textSecondary,
                            fontWeight: hasW || isToday ? '700' : '400',
                            fontSize: 11,
                          }]}>
                            {format(day, 'd')}
                          </Text>
                        </View>
                      </View>
                    );
                  })}
                </View>
              ))}
            </TouchableOpacity>
          )}

          {/* ── Workout History Feed ── */}
          {recentWorkouts.length > 0 && (
            <View>
              <View style={{
                flexDirection: 'row', alignItems: 'center',
                justifyContent: 'space-between', marginBottom: spacing[3],
              }}>
                <Text style={[typography.headingSmall, { color: colors.textPrimary, fontWeight: '700' }]}>
                  Workout History
                </Text>
                <TouchableOpacity onPress={() => router.push('/(tabs)/history')}>
                  <Text style={[typography.labelMedium, { color: colors.primary }]}>Calendar ›</Text>
                </TouchableOpacity>
              </View>

              <View style={{ gap: spacing[2] }}>
                {recentWorkouts.map((w) => {
                  const typeColor = TYPE_COLORS[w.type] ?? colors.primary;
                  const diffMs = Date.now() - w.startedAt;
                  const diffD = Math.floor(diffMs / 86400000);
                  const diffH = Math.floor(diffMs / 3600000);
                  const timeAgo = diffD === 0
                    ? (diffH === 0 ? 'Just now' : `${diffH}h ago`)
                    : diffD === 1 ? 'Yesterday'
                    : diffD < 7 ? `${diffD}d ago`
                    : format(new Date(w.startedAt), 'MMM d');

                  return (
                    <TouchableOpacity
                      key={w.id}
                      onPress={() => router.push(`/workout/${w.id}`)}
                      activeOpacity={0.8}
                      style={{
                        backgroundColor: colors.surface,
                        borderRadius: 14,
                        padding: spacing[4],
                        borderWidth: 1, borderColor: colors.border,
                        borderLeftWidth: 3, borderLeftColor: typeColor,
                      }}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                        <View style={{ flex: 1, marginRight: spacing[3] }}>
                          <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '600', marginBottom: 4 }]}>
                            {w.name}
                          </Text>
                          {/* Stats row */}
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                            {w.exerciseCount > 0 && (
                              <Text style={[typography.caption, { color: colors.textTertiary }]}>
                                {w.exerciseCount} exercise{w.exerciseCount !== 1 ? 's' : ''}
                              </Text>
                            )}
                            {w.durationSeconds != null && w.durationSeconds > 0 && (
                              <>
                                <Text style={[typography.caption, { color: colors.border }]}>·</Text>
                                <Text style={[typography.caption, { color: colors.textTertiary }]}>
                                  {formatWorkoutDuration(w.durationSeconds)}
                                </Text>
                              </>
                            )}
                            {w.volume > 0 && (
                              <>
                                <Text style={[typography.caption, { color: colors.border }]}>·</Text>
                                <Text style={[typography.caption, { color: colors.textTertiary }]}>
                                  {fmtVol(w.volume)} {weightUnit}
                                </Text>
                              </>
                            )}
                          </View>
                        </View>
                        <Text style={[typography.caption, { color: colors.textTertiary }]}>{timeAgo}</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* View all in calendar */}
              <TouchableOpacity
                onPress={() => router.push('/(tabs)/history')}
                style={{
                  marginTop: spacing[3],
                  paddingVertical: spacing[3],
                  borderRadius: 12, borderWidth: 1, borderColor: colors.border,
                  alignItems: 'center',
                }}
              >
                <Text style={[typography.labelMedium, { color: colors.textSecondary }]}>
                  View Calendar & Full History
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ── Empty state ── */}
          {recentWorkouts.length === 0 && !activeWorkout && (
            <View style={{
              backgroundColor: colors.surface, borderRadius: 16,
              padding: spacing[8], alignItems: 'center',
              borderWidth: 1, borderColor: colors.border,
            }}>
              <Text style={{ fontSize: 40, marginBottom: spacing[3] }}>🏋️</Text>
              <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '600', marginBottom: spacing[2] }]}>
                No workouts yet
              </Text>
              <Text style={[typography.caption, { color: colors.textTertiary, textAlign: 'center' }]}>
                Hit Start Workout above to log your first session.
              </Text>
            </View>
          )}

        </View>
      </ScrollView>
    </View>
  );
}
