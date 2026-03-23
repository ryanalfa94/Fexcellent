import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, SafeAreaView, Alert,
} from 'react-native';
import {
  startOfWeek, eachDayOfInterval, endOfWeek, isSameDay, format, startOfDay, subDays,
} from 'date-fns';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/core/hooks/useTheme';
import { useActiveWorkout } from '../../src/features/workout/hooks/useActiveWorkout';
import { useSettingsStore } from '../../src/core/store';
import { WorkoutRepository } from '../../src/core/database/repositories/WorkoutRepository';
import { TemplateRepository } from '../../src/core/database/repositories/TemplateRepository';
import { WorkoutSession } from '../../src/features/workout/types/workout.types';
import { getDatabase } from '../../src/core/database/db';
import { formatWorkoutDuration } from '../../src/core/utils/formatters';

const workoutRepo = new WorkoutRepository();
const templateRepo = new TemplateRepository();

const TYPE_COLORS: Record<string, string> = {
  push: '#39E87A',
  pull: '#4ECDC4',
  legs: '#A78BFA',
  upper: '#FFD60A',
  lower: '#FF6B35',
  full_body: '#FF4757',
  cardio: '#4ECDC4',
  custom: '#9CA3AF',
};

interface WorkoutSummary {
  id: number;
  name: string;
  type: string;
  startedAt: number;
  durationSeconds: number | null;
  exerciseCount: number;
}

function formatElapsed(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function HomeScreen() {
  const { colors, typography, spacing } = useTheme();
  const router = useRouter();
  const { activeWorkout, startWorkout, discardWorkout } = useActiveWorkout();
  const { weeklyGoal, firstDayOfWeek } = useSettingsStore((s) => s);

  const [recentWorkouts, setRecentWorkouts] = useState<WorkoutSummary[]>([]);
  const [weekWorkouts, setWeekWorkouts] = useState<WorkoutSession[]>([]);
  const [streak, setStreak] = useState(0);
  const [templateCount, setTemplateCount] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  // Elapsed timer for active workout
  useEffect(() => {
    if (!activeWorkout) { setElapsed(0); return; }
    const tick = () => setElapsed(Math.floor((Date.now() - activeWorkout.startedAt) / 1000));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [activeWorkout]);

  const loadData = useCallback(() => {
    const weekStart = startOfWeek(new Date(), {
      weekStartsOn: firstDayOfWeek === 'sunday' ? 0 : 1,
    });
    const weekEnd = endOfWeek(new Date(), {
      weekStartsOn: firstDayOfWeek === 'sunday' ? 0 : 1,
    });

    // This week's workouts (for strip)
    const thisWeek = workoutRepo.findByDateRange(weekStart.getTime(), weekEnd.getTime());
    setWeekWorkouts(thisWeek);

    // Streak: consecutive days back from today with at least one finished workout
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

    // Recent workouts with exercise count (single JOIN query)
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
        GROUP BY ws.id
        ORDER BY ws.started_at DESC
        LIMIT 3
      `);
      setRecentWorkouts(rows);
    } catch {
      const fallback = workoutRepo.findCompleted(3);
      setRecentWorkouts(
        fallback.map((w) => ({
          id: w.id, name: w.name, type: w.type,
          startedAt: w.startedAt, durationSeconds: w.durationSeconds ?? null,
          exerciseCount: 0,
        }))
      );
    }

    // Template count
    setTemplateCount(templateRepo.findAll().length);
  }, [firstDayOfWeek]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleStartWorkout = () => {
    if (activeWorkout) {
      Alert.alert(
        'Workout in Progress',
        `You have "${activeWorkout.name}" in progress. What would you like to do?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Continue Current',
            onPress: () => router.push('/workout/active'),
          },
          {
            text: 'Discard & Start New',
            style: 'destructive',
            onPress: () => {
              discardWorkout();
              startWorkout();
              router.push('/workout/active');
            },
          },
        ]
      );
      return;
    }
    startWorkout();
    router.push('/workout/active');
  };

  // Build week strip
  const weekStartDow = firstDayOfWeek === 'sunday' ? 0 : 1;
  const weekStart = startOfWeek(new Date(), { weekStartsOn: weekStartDow });
  const weekDays = eachDayOfInterval({ start: weekStart, end: endOfWeek(new Date(), { weekStartsOn: weekStartDow }) });
  const today = new Date();
  const workoutsThisWeek = weekWorkouts.length;

  // Time of day greeting
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        {/* ── Header ── */}
        <View style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: spacing[5],
          paddingTop: spacing[4],
          paddingBottom: spacing[3],
        }}>
          <View>
            <Text style={[typography.displaySmall, { color: colors.primary, fontWeight: '700', lineHeight: 32 }]}>
              Flexcellent
            </Text>
            <Text style={[typography.caption, { color: colors.textTertiary, marginTop: 1 }]}>
              {greeting} · {format(today, 'EEE, MMM d')}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/profile')}
            style={{
              width: 40, height: 40, borderRadius: 20,
              backgroundColor: colors.surface,
              borderWidth: 1, borderColor: colors.border,
              alignItems: 'center', justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 18 }}>👤</Text>
          </TouchableOpacity>
        </View>

        <View style={{ paddingHorizontal: spacing[5], gap: spacing[4] }}>

          {/* ── Active Workout Card ── */}
          {activeWorkout && (
            <TouchableOpacity
              onPress={() => router.push('/workout/active')}
              activeOpacity={0.85}
              style={{
                backgroundColor: colors.primary + '18',
                borderRadius: 16,
                padding: spacing[4],
                borderWidth: 1.5,
                borderColor: colors.primary + '60',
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
                  backgroundColor: colors.primary,
                  borderRadius: 12,
                  paddingVertical: spacing[2],
                  paddingHorizontal: spacing[4],
                }}>
                  <Text style={[typography.labelMedium, { color: colors.primaryForeground }]}>
                    Continue
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          )}

          {/* ── Weekly Progress ── */}
          <View style={{
            backgroundColor: colors.surface,
            borderRadius: 16,
            padding: spacing[4],
            borderWidth: 1,
            borderColor: colors.border,
          }}>
            {/* Top row: count + streak */}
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
                  backgroundColor: '#FF6B3520',
                  borderRadius: 20, paddingVertical: 4, paddingHorizontal: 10,
                  borderWidth: 1, borderColor: '#FF6B3540',
                }}>
                  <Text style={{ fontSize: 14 }}>🔥</Text>
                  <Text style={[typography.labelMedium, { color: '#FF6B35' }]}>
                    {streak} day{streak !== 1 ? 's' : ''}
                  </Text>
                </View>
              )}
            </View>

            {/* Progress bar */}
            <View style={{
              height: 4, backgroundColor: colors.border,
              borderRadius: 2, marginBottom: spacing[4], overflow: 'hidden',
            }}>
              <View style={{
                height: 4, borderRadius: 2,
                width: `${Math.min(100, (workoutsThisWeek / weeklyGoal) * 100)}%`,
                backgroundColor: colors.primary,
              }} />
            </View>

            {/* Day dots */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              {weekDays.map((day) => {
                const isToday = isSameDay(day, today);
                const isFuture = day > today;
                const dayWorkouts = weekWorkouts.filter((w) =>
                  isSameDay(new Date(w.startedAt), day)
                );
                const hasWorkout = dayWorkouts.length > 0;
                const dotColor = hasWorkout
                  ? (TYPE_COLORS[dayWorkouts[0].type] ?? colors.primary)
                  : 'transparent';

                return (
                  <View key={day.toISOString()} style={{ alignItems: 'center', gap: 6 }}>
                    <Text style={[
                      typography.caption,
                      {
                        color: isToday ? colors.primary : colors.textTertiary,
                        fontWeight: isToday ? '700' : '400',
                        fontSize: 11,
                      },
                    ]}>
                      {format(day, 'EEE').toUpperCase()}
                    </Text>
                    <View style={{
                      width: 28, height: 28, borderRadius: 14,
                      alignItems: 'center', justifyContent: 'center',
                      backgroundColor: hasWorkout ? dotColor + '25' : 'transparent',
                      borderWidth: isToday && !hasWorkout ? 1.5 : 0,
                      borderColor: colors.primary,
                    }}>
                      {hasWorkout ? (
                        <View style={{
                          width: 10, height: 10, borderRadius: 5,
                          backgroundColor: dotColor,
                        }} />
                      ) : isFuture ? null : (
                        <View style={{
                          width: 6, height: 6, borderRadius: 3,
                          backgroundColor: colors.border,
                        }} />
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

          {/* ── Start Workout ── */}
          <TouchableOpacity
            onPress={handleStartWorkout}
            activeOpacity={0.85}
            style={{
              backgroundColor: colors.primary,
              borderRadius: 16,
              paddingVertical: spacing[4] + 2,
              alignItems: 'center',
            }}
          >
            <Text style={[typography.labelLarge, { color: colors.primaryForeground, fontSize: 17, fontWeight: '700' }]}>
              {activeWorkout ? '+ New Workout' : 'Start Workout'}
            </Text>
          </TouchableOpacity>

          {/* Use Template — only shown if templates exist */}
          {templateCount > 0 && (
            <TouchableOpacity
              onPress={() => router.push('/(tabs)/templates')}
              activeOpacity={0.85}
              style={{
                backgroundColor: colors.surface,
                borderRadius: 16,
                paddingVertical: spacing[4],
                alignItems: 'center',
                borderWidth: 1,
                borderColor: colors.border,
                flexDirection: 'row',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <Text style={{ fontSize: 16 }}>📋</Text>
              <Text style={[typography.labelLarge, { color: colors.textPrimary, fontSize: 15 }]}>
                Use Template
              </Text>
              <View style={{
                backgroundColor: colors.primary + '25',
                borderRadius: 10,
                paddingHorizontal: 7,
                paddingVertical: 2,
              }}>
                <Text style={[typography.caption, { color: colors.primary, fontWeight: '700' }]}>
                  {templateCount}
                </Text>
              </View>
            </TouchableOpacity>
          )}

          {/* ── Recent Workouts ── */}
          {recentWorkouts.length > 0 && (
            <View>
              <View style={{
                flexDirection: 'row', alignItems: 'center',
                justifyContent: 'space-between', marginBottom: spacing[3],
              }}>
                <Text style={[typography.headingSmall, { color: colors.textPrimary, fontWeight: '700' }]}>
                  Recent Workouts
                </Text>
                <TouchableOpacity onPress={() => router.push('/(tabs)/history')}>
                  <Text style={[typography.labelMedium, { color: colors.primary }]}>View all</Text>
                </TouchableOpacity>
              </View>

              <View style={{ gap: spacing[3] }}>
                {recentWorkouts.map((w) => {
                  const typeColor = TYPE_COLORS[w.type] ?? colors.primary;
                  const timeAgo = (() => {
                    const diffMs = Date.now() - w.startedAt;
                    const diffH = Math.floor(diffMs / 3600000);
                    const diffD = Math.floor(diffMs / 86400000);
                    if (diffD === 0) return diffH === 0 ? 'Just now' : `${diffH}h ago`;
                    if (diffD === 1) return 'Yesterday';
                    if (diffD < 7) return `${diffD} days ago`;
                    return format(new Date(w.startedAt), 'MMM d');
                  })();

                  return (
                    <TouchableOpacity
                      key={w.id}
                      onPress={() => router.push(`/workout/${w.id}`)}
                      activeOpacity={0.8}
                      style={{
                        backgroundColor: colors.surface,
                        borderRadius: 14,
                        padding: spacing[4],
                        borderWidth: 1,
                        borderColor: colors.border,
                        borderLeftWidth: 3,
                        borderLeftColor: typeColor,
                      }}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                        <View style={{ flex: 1 }}>
                          <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '600', marginBottom: 4 }]}>
                            {w.name}
                          </Text>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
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
                            <Text style={[typography.caption, { color: colors.border }]}>·</Text>
                            <Text style={[typography.caption, { color: typeColor, fontWeight: '600' }]}>
                              {w.type.charAt(0).toUpperCase() + w.type.slice(1).replace('_', ' ')}
                            </Text>
                          </View>
                        </View>
                        <Text style={[typography.caption, { color: colors.textTertiary, marginLeft: 8 }]}>
                          {timeAgo}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* Empty state — no workouts at all */}
          {recentWorkouts.length === 0 && !activeWorkout && (
            <View style={{
              backgroundColor: colors.surface,
              borderRadius: 16,
              padding: spacing[8],
              alignItems: 'center',
              borderWidth: 1,
              borderColor: colors.border,
            }}>
              <Text style={{ fontSize: 40, marginBottom: spacing[3] }}>🏋️</Text>
              <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '600', marginBottom: spacing[2] }]}>
                No workouts yet
              </Text>
              <Text style={[typography.caption, { color: colors.textTertiary, textAlign: 'center' }]}>
                Start your first workout to begin tracking your progress.
              </Text>
            </View>
          )}

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
