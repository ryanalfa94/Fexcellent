import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, Switch, TouchableOpacity,
  SafeAreaView, TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import { format } from 'date-fns';
import { useTheme } from '../../src/core/hooks/useTheme';
import { useSettingsStore } from '../../src/core/store';
import { UserRepository } from '../../src/core/database/repositories/UserRepository';
import { WorkoutRepository } from '../../src/core/database/repositories/WorkoutRepository';
import { UserProfile } from '../../src/features/workout/types/workout.types';

const userRepo = new UserRepository();
const workoutRepo = new WorkoutRepository();

export default function ProfileScreen() {
  const { colors, typography, spacing } = useTheme();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [totalWorkouts, setTotalWorkouts] = useState(0);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBodyweight, setEditBodyweight] = useState('');

  const {
    weightUnit, setWeightUnit,
    hapticsEnabled, setHapticsEnabled,
    autoStartTimer, setAutoStartTimer,
    darkMode, setDarkMode,
    weeklyGoal, setWeeklyGoal,
    defaultRestDuration, setDefaultRestDuration,
    firstDayOfWeek, setFirstDayOfWeek,
  } = useSettingsStore((s) => s);

  useEffect(() => {
    const u = userRepo.getOrCreate();
    setUser(u);
    setTotalWorkouts(workoutRepo.countAll());
  }, []);

  const startEdit = () => {
    setEditName(user?.displayName ?? '');
    setEditBodyweight(user?.bodyweight != null ? String(user.bodyweight) : '');
    setEditing(true);
  };

  const saveEdit = () => {
    const bw = parseFloat(editBodyweight);
    const updates: Partial<Omit<UserProfile, 'id'>> = {
      displayName: editName.trim() || undefined,
      bodyweight: isNaN(bw) ? undefined : bw,
    };
    userRepo.update(updates);
    setUser((u) => u ? { ...u, ...updates } : u);
    setEditing(false);
  };

  const memberSince = user?.createdAt
    ? format(new Date(user.createdAt), 'MMM yyyy')
    : '—';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
          {/* Header */}
          <View style={{ paddingHorizontal: spacing[5], paddingTop: spacing[4], paddingBottom: spacing[2] }}>
            <Text style={[typography.displaySmall, { color: colors.textPrimary, fontWeight: '700' }]}>Profile</Text>
          </View>

          <View style={{ paddingHorizontal: spacing[5], gap: spacing[4] }}>
            {/* Profile card */}
            <View style={{
              backgroundColor: colors.surface,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: colors.border,
              padding: spacing[5],
            }}>
              {/* Avatar + name */}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[4], marginBottom: spacing[4] }}>
                <View style={{
                  width: 64, height: 64, borderRadius: 32,
                  backgroundColor: colors.primary + '20',
                  borderWidth: 2, borderColor: colors.primary,
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  <Text style={{ fontSize: 28 }}>🏋️</Text>
                </View>
                <View style={{ flex: 1 }}>
                  {editing ? (
                    <TextInput
                      value={editName}
                      onChangeText={setEditName}
                      placeholder="Your name"
                      placeholderTextColor={colors.textTertiary}
                      style={[typography.headingSmall, {
                        color: colors.textPrimary,
                        borderBottomWidth: 1,
                        borderBottomColor: colors.primary,
                        paddingVertical: 2,
                      }]}
                    />
                  ) : (
                    <Text style={[typography.headingSmall, { color: colors.textPrimary, fontWeight: '700' }]}>
                      {user?.displayName || 'Set your name'}
                    </Text>
                  )}
                  <Text style={[typography.caption, { color: colors.textTertiary, marginTop: 2 }]}>
                    Member since {memberSince}
                  </Text>
                </View>
              </View>

              {/* Stats row */}
              <View style={{ flexDirection: 'row', gap: spacing[3], marginBottom: spacing[4] }}>
                <View style={{
                  flex: 1, backgroundColor: colors.surfaceElevated,
                  borderRadius: 12, padding: spacing[3],
                  borderWidth: 1, borderColor: colors.border,
                }}>
                  <Text style={{ fontSize: 18, marginBottom: 4 }}>🏆</Text>
                  <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '600' }]}>
                    {totalWorkouts}
                  </Text>
                  <Text style={[typography.caption, { color: colors.textTertiary }]}>Workouts</Text>
                </View>
                <View style={{
                  flex: 1, backgroundColor: colors.surfaceElevated,
                  borderRadius: 12, padding: spacing[3],
                  borderWidth: 1, borderColor: colors.border,
                }}>
                  <Text style={{ fontSize: 18, marginBottom: 4 }}>⚖️</Text>
                  {editing ? (
                    <TextInput
                      value={editBodyweight}
                      onChangeText={setEditBodyweight}
                      placeholder="—"
                      placeholderTextColor={colors.textTertiary}
                      keyboardType="decimal-pad"
                      style={[typography.bodyMedium, {
                        color: colors.textPrimary,
                        fontWeight: '600',
                        borderBottomWidth: 1,
                        borderBottomColor: colors.primary,
                        paddingVertical: 2,
                        minWidth: 50,
                      }]}
                    />
                  ) : (
                    <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '600' }]}>
                      {user?.bodyweight != null ? `${user.bodyweight} ${weightUnit}` : '—'}
                    </Text>
                  )}
                  <Text style={[typography.caption, { color: colors.textTertiary }]}>Bodyweight</Text>
                </View>
              </View>

              {editing ? (
                <View style={{ flexDirection: 'row', gap: spacing[3] }}>
                  <TouchableOpacity
                    onPress={() => setEditing(false)}
                    style={{
                      flex: 1, paddingVertical: spacing[3],
                      borderRadius: 12, borderWidth: 1, borderColor: colors.border,
                      alignItems: 'center',
                    }}
                  >
                    <Text style={[typography.labelMedium, { color: colors.textSecondary }]}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={saveEdit}
                    style={{
                      flex: 1, paddingVertical: spacing[3],
                      borderRadius: 12, backgroundColor: colors.primary,
                      alignItems: 'center',
                    }}
                  >
                    <Text style={[typography.labelMedium, { color: colors.primaryForeground, fontWeight: '700' }]}>Save</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  onPress={startEdit}
                  style={{
                    paddingVertical: spacing[3],
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: colors.border,
                    alignItems: 'center',
                  }}
                >
                  <Text style={[typography.labelMedium, { color: colors.textPrimary }]}>Edit Profile</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Settings */}
            <Text style={[typography.labelMedium, { color: colors.textTertiary, paddingLeft: 4 }]}>Settings</Text>
            <View style={{
              backgroundColor: colors.surface,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: colors.border,
              overflow: 'hidden',
            }}>
              {/* Dark Mode */}
              <View style={{
                flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                paddingHorizontal: spacing[4], paddingVertical: spacing[4],
                borderBottomWidth: 1, borderBottomColor: colors.border,
              }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
                  <Text style={{ fontSize: 18 }}>🌙</Text>
                  <Text style={[typography.bodyMedium, { color: colors.textPrimary }]}>Dark Mode</Text>
                </View>
                <Switch
                  value={darkMode === 'dark'}
                  onValueChange={(val) => {
                    const mode = val ? 'dark' : 'light';
                    setDarkMode(mode);
                    userRepo.update({ darkMode: mode });
                  }}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor='#ffffff'
                />
              </View>

              {/* Haptics */}
              <View style={{
                flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                paddingHorizontal: spacing[4], paddingVertical: spacing[4],
                borderBottomWidth: 1, borderBottomColor: colors.border,
              }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
                  <Text style={{ fontSize: 18 }}>📳</Text>
                  <Text style={[typography.bodyMedium, { color: colors.textPrimary }]}>Haptics</Text>
                </View>
                <Switch
                  value={hapticsEnabled}
                  onValueChange={(val) => {
                    setHapticsEnabled(val);
                    userRepo.update({ hapticsEnabled: val });
                  }}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor='#ffffff'
                />
              </View>

              {/* Rest Timer */}
              <View style={{
                flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                paddingHorizontal: spacing[4], paddingVertical: spacing[4],
              }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
                  <Text style={{ fontSize: 18 }}>⏱️</Text>
                  <Text style={[typography.bodyMedium, { color: colors.textPrimary }]}>Default Rest</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                  <TouchableOpacity
                    onPress={() => {
                      const next = Math.max(30, defaultRestDuration - 15);
                      setDefaultRestDuration(next);
                      userRepo.update({ defaultRestDuration: next });
                    }}
                    style={{
                      width: 28, height: 28, borderRadius: 6,
                      borderWidth: 1, borderColor: colors.border,
                      alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    <Text style={{ color: colors.textPrimary, fontSize: 14 }}>−</Text>
                  </TouchableOpacity>
                  <Text style={[typography.bodySmall, { color: colors.primary, fontWeight: '600', minWidth: 36, textAlign: 'center' }]}>
                    {defaultRestDuration}s
                  </Text>
                  <TouchableOpacity
                    onPress={() => {
                      const next = Math.min(300, defaultRestDuration + 15);
                      setDefaultRestDuration(next);
                      userRepo.update({ defaultRestDuration: next });
                    }}
                    style={{
                      width: 28, height: 28, borderRadius: 6,
                      borderWidth: 1, borderColor: colors.border,
                      alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    <Text style={{ color: colors.textPrimary, fontSize: 14 }}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Units */}
            <Text style={[typography.labelMedium, { color: colors.textTertiary, paddingLeft: 4 }]}>Units</Text>
            <View style={{
              backgroundColor: colors.surface,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: colors.border,
              padding: spacing[4],
            }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '600' }]}>
                  Weight
                </Text>
                <View style={{
                  flexDirection: 'row',
                  backgroundColor: colors.surfaceElevated,
                  borderRadius: 10,
                  padding: 3,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}>
                  {(['lbs', 'kg'] as const).map((unit) => (
                    <TouchableOpacity
                      key={unit}
                      onPress={() => {
                        setWeightUnit(unit);
                        userRepo.update({ weightUnit: unit });
                      }}
                      style={{
                        paddingVertical: 6,
                        paddingHorizontal: 16,
                        borderRadius: 8,
                        backgroundColor: weightUnit === unit ? colors.primary : 'transparent',
                      }}
                    >
                      <Text style={[
                        typography.labelMedium,
                        { color: weightUnit === unit ? colors.primaryForeground : colors.textSecondary },
                      ]}>
                        {unit}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>

            {/* Week starts on */}
            <View style={{
              backgroundColor: colors.surface,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: colors.border,
              padding: spacing[4],
            }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '600' }]}>
                  Week Starts On
                </Text>
                <View style={{
                  flexDirection: 'row',
                  backgroundColor: colors.surfaceElevated,
                  borderRadius: 10,
                  padding: 3,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}>
                  {(['monday', 'sunday'] as const).map((day) => (
                    <TouchableOpacity
                      key={day}
                      onPress={() => {
                        setFirstDayOfWeek(day);
                        userRepo.update({ firstDayOfWeek: day });
                      }}
                      style={{
                        paddingVertical: 6,
                        paddingHorizontal: 14,
                        borderRadius: 8,
                        backgroundColor: firstDayOfWeek === day ? colors.primary : 'transparent',
                      }}
                    >
                      <Text style={[
                        typography.labelMedium,
                        { color: firstDayOfWeek === day ? colors.primaryForeground : colors.textSecondary },
                      ]}>
                        {day.charAt(0).toUpperCase() + day.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>

            {/* Goals */}
            <Text style={[typography.labelMedium, { color: colors.textTertiary, paddingLeft: 4 }]}>Goals</Text>
            <View style={{
              backgroundColor: colors.surface,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: colors.border,
              overflow: 'hidden',
            }}>
              {/* Weekly goal stepper */}
              <View style={{
                flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                paddingHorizontal: spacing[4], paddingVertical: spacing[4],
                borderBottomWidth: 1, borderBottomColor: colors.border,
              }}>
                <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '600' }]}>
                  Weekly Goal
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
                  <TouchableOpacity
                    onPress={() => {
                      const next = Math.max(1, weeklyGoal - 1);
                      setWeeklyGoal(next);
                      userRepo.update({ weeklyGoal: next });
                    }}
                    style={{
                      width: 32, height: 32, borderRadius: 8,
                      borderWidth: 1, borderColor: colors.border,
                      alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    <Text style={{ color: colors.textPrimary, fontSize: 18, lineHeight: 22 }}>−</Text>
                  </TouchableOpacity>
                  <Text style={[typography.bodyMedium, { color: colors.primary, fontWeight: '700', minWidth: 60, textAlign: 'center' }]}>
                    {weeklyGoal} day{weeklyGoal !== 1 ? 's' : ''}
                  </Text>
                  <TouchableOpacity
                    onPress={() => {
                      const next = Math.min(7, weeklyGoal + 1);
                      setWeeklyGoal(next);
                      userRepo.update({ weeklyGoal: next });
                    }}
                    style={{
                      width: 32, height: 32, borderRadius: 8,
                      borderWidth: 1, borderColor: colors.border,
                      alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    <Text style={{ color: colors.textPrimary, fontSize: 18, lineHeight: 22 }}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Auto-start Timer */}
              <View style={{
                flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                paddingHorizontal: spacing[4], paddingVertical: spacing[4],
              }}>
                <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '600' }]}>
                  Auto-start Timer
                </Text>
                <Switch
                  value={autoStartTimer}
                  onValueChange={(val) => {
                    setAutoStartTimer(val);
                    userRepo.update({ autoStartTimer: val });
                  }}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor='#ffffff'
                />
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
