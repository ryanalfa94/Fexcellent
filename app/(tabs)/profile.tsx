import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, ScrollView, Switch, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform,
  Animated, Pressable, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { format } from 'date-fns';
import { useTheme } from '../../src/core/hooks/useTheme';
import { useSettingsStore } from '../../src/core/store';
import { UserRepository } from '../../src/core/database/repositories/UserRepository';
import { WorkoutRepository } from '../../src/core/database/repositories/WorkoutRepository';
import { BodyweightRepository, BodyweightEntry } from '../../src/core/database/repositories/BodyweightRepository';
import { UserProfile, FitnessLevel, FitnessGoal, SessionLength } from '../../src/features/workout/types/workout.types';
import { ms } from '../../src/core/utils/responsive';

const userRepo = new UserRepository();
const workoutRepo = new WorkoutRepository();
const bwRepo = new BodyweightRepository();

const ANIMAL_AVATARS = [
  '🐼', '🦁', '🐯', '🦊', '🐨', '🐸',
  '🦄', '🐺', '🦝', '🐧', '🐻', '🦅',
  '🐮', '🐱', '🐶', '🦖', '🦋', '🦥',
];

function AvatarOption({
  emoji, selected, onPress, colors, spacing,
}: {
  emoji: string; selected: boolean; onPress: () => void;
  colors: any; spacing: any;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.spring(scale, { toValue: 0.75, useNativeDriver: true, speed: 40, bounciness: 0 }),
      Animated.spring(scale, { toValue: 1.2, useNativeDriver: true, speed: 12, bounciness: 18 }),
      Animated.spring(scale, { toValue: 1.0, useNativeDriver: true, speed: 20, bounciness: 8 }),
    ]).start();
    onPress();
  };

  return (
    <Pressable onPress={handlePress}>
      <Animated.View style={{
        transform: [{ scale }],
        width: ms(56), height: ms(56),
        borderRadius: ms(16),
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: selected ? colors.primary + '25' : colors.surfaceElevated,
        borderWidth: selected ? 2 : 1,
        borderColor: selected ? colors.primary : colors.border,
      }}>
        <Text style={{ fontSize: 30 }}>{emoji}</Text>
      </Animated.View>
    </Pressable>
  );
}

export default function ProfileScreen() {
  const { colors, typography, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [totalWorkouts, setTotalWorkouts] = useState(0);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBodyweight, setEditBodyweight] = useState('');
  const [bwHistory, setBwHistory] = useState<BodyweightEntry[]>([]);

  const {
    weightUnit, setWeightUnit,
    hapticsEnabled, setHapticsEnabled,
    autoStartTimer, setAutoStartTimer,
    darkMode, setDarkMode,
    weeklyGoal, setWeeklyGoal,
    defaultRestDuration, setDefaultRestDuration,
    firstDayOfWeek, setFirstDayOfWeek,
    weeklyVolumeGoal, setWeeklyVolumeGoal,
    fitnessLevel, setFitnessLevel,
    fitnessGoal, setFitnessGoal,
    sessionLength, setSessionLength,
  } = useSettingsStore((s) => s);

  const [editingVolume, setEditingVolume] = useState(false);
  const [volumeInput, setVolumeInput] = useState('');
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  const handleSelectAvatar = (emoji: string) => {
    userRepo.update({ avatarUri: emoji });
    setUser((u) => u ? { ...u, avatarUri: emoji } : u);
    setShowAvatarPicker(false);
  };

  useEffect(() => {
    const u = userRepo.getOrCreate();
    setUser(u);
    setTotalWorkouts(workoutRepo.countAll());
    setBwHistory(bwRepo.findRecent(10).reverse());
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
    // Log bodyweight entry if a valid weight was entered
    if (!isNaN(bw) && bw > 0) {
      bwRepo.log(bw);
      setBwHistory(bwRepo.findRecent(10).reverse());
    }
    setEditing(false);
  };

  const memberSince = user?.createdAt
    ? format(new Date(user.createdAt), 'MMM yyyy')
    : '—';

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
          {/* Header */}
          <View style={{ paddingHorizontal: spacing[5], paddingTop: insets.top + spacing[4], paddingBottom: spacing[2] }}>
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
                <TouchableOpacity
                  onPress={() => setShowAvatarPicker((v) => !v)}
                  activeOpacity={0.8}
                >
                  <View style={{
                    width: ms(64), height: ms(64), borderRadius: ms(32),
                    backgroundColor: colors.primary + '20',
                    borderWidth: 2, borderColor: colors.primary,
                    alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Text style={{ fontSize: 32 }}>{user?.avatarUri || '🐼'}</Text>
                  </View>
                  <View style={{
                    position: 'absolute', bottom: 0, right: 0,
                    width: 20, height: 20, borderRadius: 10,
                    backgroundColor: colors.primary,
                    alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Text style={{ fontSize: 10, color: colors.primaryForeground }}>✎</Text>
                  </View>
                </TouchableOpacity>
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

              {/* Avatar picker grid */}
              {showAvatarPicker && (
                <View style={{
                  marginBottom: spacing[4],
                  padding: spacing[3],
                  backgroundColor: colors.surfaceElevated,
                  borderRadius: 16,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}>
                  <Text style={[typography.labelSmall, { color: colors.textTertiary, marginBottom: spacing[3], letterSpacing: 0.8 }]}>
                    CHOOSE YOUR AVATAR
                  </Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] }}>
                    {ANIMAL_AVATARS.map((emoji) => (
                      <AvatarOption
                        key={emoji}
                        emoji={emoji}
                        selected={(user?.avatarUri || '🐼') === emoji}
                        onPress={() => handleSelectAvatar(emoji)}
                        colors={colors}
                        spacing={spacing}
                      />
                    ))}
                  </View>
                </View>
              )}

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

              {/* Bodyweight history sparkline */}
              {bwHistory.length >= 2 && !editing && (() => {
                const vals = bwHistory.map((e) => e.weight);
                const minV = Math.min(...vals);
                const maxV = Math.max(...vals);
                const range = maxV - minV || 1;
                const H = 40;
                const W_BAR = 6;
                const GAP = 4;
                return (
                  <View style={{ marginBottom: spacing[4] }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing[2] }}>
                      <Text style={[typography.labelSmall, { color: colors.textTertiary }]}>BODYWEIGHT TREND</Text>
                      <Text style={[typography.caption, { color: colors.textTertiary }]}>
                        {vals[0]} → {vals[vals.length - 1]} {weightUnit}
                      </Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: H + 16, gap: GAP }}>
                      {bwHistory.map((entry, i) => {
                        const barH = Math.max(4, ((entry.weight - minV) / range) * H);
                        const isLast = i === bwHistory.length - 1;
                        return (
                          <View key={entry.id} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: H + 16 }}>
                            <View style={{
                              width: '100%', height: barH,
                              backgroundColor: isLast ? colors.primary : colors.primary + '50',
                              borderRadius: 3,
                            }} />
                            {isLast && (
                              <Text style={[typography.caption, { color: colors.primary, fontSize: 9, marginTop: 2, fontWeight: '700' }]}>
                                {entry.weight}
                              </Text>
                            )}
                          </View>
                        );
                      })}
                    </View>
                  </View>
                );
              })()}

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
                      width: ms(36), height: ms(36), borderRadius: 8,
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
                      width: ms(36), height: ms(36), borderRadius: 8,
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

            {/* Week resets on */}
            <View style={{
              backgroundColor: colors.surface,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: colors.border,
              padding: spacing[4],
              gap: spacing[3],
            }}>
              <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '600' }]}>
                Week Resets On
              </Text>
              <View style={{ flexDirection: 'row', gap: spacing[1] }}>
                {([
                  { label: 'Sun', value: 0 },
                  { label: 'Mon', value: 1 },
                  { label: 'Tue', value: 2 },
                  { label: 'Wed', value: 3 },
                  { label: 'Thu', value: 4 },
                  { label: 'Fri', value: 5 },
                  { label: 'Sat', value: 6 },
                ] as const).map(({ label, value }) => (
                  <TouchableOpacity
                    key={value}
                    onPress={() => {
                      setFirstDayOfWeek(value);
                      userRepo.update({ firstDayOfWeek: value });
                    }}
                    style={{
                      flex: 1,
                      paddingVertical: 8,
                      borderRadius: 8,
                      alignItems: 'center',
                      backgroundColor: firstDayOfWeek === value ? colors.primary : colors.surfaceElevated,
                      borderWidth: 1,
                      borderColor: firstDayOfWeek === value ? colors.primary : colors.border,
                    }}
                  >
                    <Text style={[
                      typography.labelSmall,
                      { color: firstDayOfWeek === value ? colors.primaryForeground : colors.textSecondary, fontSize: 11 },
                    ]}>
                      {label}
                    </Text>
                  </TouchableOpacity>
                ))}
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
                      width: ms(40), height: ms(40), borderRadius: 8,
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
                      width: ms(40), height: ms(40), borderRadius: 8,
                      borderWidth: 1, borderColor: colors.border,
                      alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    <Text style={{ color: colors.textPrimary, fontSize: 18, lineHeight: 22 }}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Weekly Volume Goal */}
              <View style={{
                paddingHorizontal: spacing[4], paddingVertical: spacing[4],
                borderBottomWidth: 1, borderBottomColor: colors.border,
              }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '600' }]}>
                      Weekly Volume Goal
                    </Text>
                    <Text style={[typography.caption, { color: colors.textTertiary, marginTop: 2 }]}>
                      Target total weight lifted per week
                    </Text>
                  </View>
                  {editingVolume ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                      <TextInput
                        value={volumeInput}
                        onChangeText={setVolumeInput}
                        keyboardType="number-pad"
                        autoFocus
                        style={[typography.bodyMedium, {
                          color: colors.primary,
                          fontWeight: '700',
                          borderBottomWidth: 1.5,
                          borderBottomColor: colors.primary,
                          minWidth: 80,
                          textAlign: 'right',
                          paddingVertical: 2,
                        }]}
                      />
                      <Text style={[typography.caption, { color: colors.textTertiary }]}>{weightUnit}</Text>
                      <TouchableOpacity
                        onPress={() => {
                          const parsed = parseInt(volumeInput.replace(/,/g, ''), 10);
                          if (isNaN(parsed) || parsed < 1000) {
                            Alert.alert('Invalid goal', `Weekly volume goal must be at least 1,000 ${weightUnit}.`);
                            return;
                          }
                          const snapped = Math.round(parsed / 500) * 500;
                          setWeeklyVolumeGoal(snapped);
                          userRepo.update({ weeklyVolumeGoal: snapped });
                          setEditingVolume(false);
                        }}
                        style={{
                          paddingHorizontal: spacing[3], paddingVertical: spacing[1] + 2,
                          borderRadius: 8, backgroundColor: colors.primary,
                        }}
                      >
                        <Text style={[typography.labelSmall, { color: colors.primaryForeground, fontWeight: '700' }]}>
                          Save
                        </Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity
                      onPress={() => {
                        setVolumeInput(String(weeklyVolumeGoal));
                        setEditingVolume(true);
                      }}
                      style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}
                    >
                      <Text style={[typography.bodyMedium, { color: colors.primary, fontWeight: '700' }]}>
                        {weeklyVolumeGoal.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      </Text>
                      <Text style={[typography.caption, { color: colors.textTertiary }]}>{weightUnit}</Text>
                      <Text style={[typography.caption, { color: colors.textTertiary }]}>✎</Text>
                    </TouchableOpacity>
                  )}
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

            {/* ── Fitness Profile ── */}
            <Text style={[typography.labelMedium, { color: colors.textTertiary, paddingLeft: 4 }]}>Fitness Profile</Text>
            <View style={{
              backgroundColor: colors.surface, borderRadius: 16,
              borderWidth: 1, borderColor: colors.border, overflow: 'hidden',
            }}>
              {/* Experience Level */}
              <View style={{ paddingHorizontal: spacing[4], paddingVertical: spacing[4], borderBottomWidth: 1, borderBottomColor: colors.border, gap: spacing[3] }}>
                <Text style={[typography.bodySmall, { color: colors.textTertiary, fontWeight: '600' }]}>Experience Level</Text>
                <View style={{ flexDirection: 'row', gap: spacing[2] }}>
                  {([
                    { value: 'beginner' as FitnessLevel, label: 'Beginner' },
                    { value: 'intermediate' as FitnessLevel, label: 'Intermediate' },
                    { value: 'advanced' as FitnessLevel, label: 'Advanced' },
                  ]).map((opt) => (
                    <TouchableOpacity
                      key={opt.value}
                      onPress={() => { setFitnessLevel(opt.value); userRepo.update({ fitnessLevel: opt.value }); }}
                      style={{
                        flex: 1, paddingVertical: spacing[2], borderRadius: 8, alignItems: 'center',
                        backgroundColor: fitnessLevel === opt.value ? colors.primary : colors.surfaceElevated,
                        borderWidth: 1, borderColor: fitnessLevel === opt.value ? colors.primary : colors.border,
                      }}
                    >
                      <Text style={[typography.caption, { color: fitnessLevel === opt.value ? colors.primaryForeground : colors.textSecondary, fontWeight: '600' }]}>
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Fitness Goal */}
              <View style={{ paddingHorizontal: spacing[4], paddingVertical: spacing[4], borderBottomWidth: 1, borderBottomColor: colors.border, gap: spacing[3] }}>
                <Text style={[typography.bodySmall, { color: colors.textTertiary, fontWeight: '600' }]}>Goal</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] }}>
                  {([
                    { value: 'strength' as FitnessGoal, label: 'Strength' },
                    { value: 'muscle' as FitnessGoal, label: 'Muscle' },
                    { value: 'fat_loss' as FitnessGoal, label: 'Fat Loss' },
                    { value: 'general_fitness' as FitnessGoal, label: 'General' },
                  ]).map((opt) => (
                    <TouchableOpacity
                      key={opt.value}
                      onPress={() => { setFitnessGoal(opt.value); userRepo.update({ fitnessGoal: opt.value }); }}
                      style={{
                        paddingVertical: spacing[2], paddingHorizontal: spacing[3], borderRadius: 8,
                        backgroundColor: fitnessGoal === opt.value ? colors.primary : colors.surfaceElevated,
                        borderWidth: 1, borderColor: fitnessGoal === opt.value ? colors.primary : colors.border,
                      }}
                    >
                      <Text style={[typography.caption, { color: fitnessGoal === opt.value ? colors.primaryForeground : colors.textSecondary, fontWeight: '600' }]}>
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Session Length */}
              <View style={{ paddingHorizontal: spacing[4], paddingVertical: spacing[4], gap: spacing[3] }}>
                <Text style={[typography.bodySmall, { color: colors.textTertiary, fontWeight: '600' }]}>Typical Session</Text>
                <View style={{ flexDirection: 'row', gap: spacing[2] }}>
                  {([30, 45, 60, 90] as SessionLength[]).map((mins) => (
                    <TouchableOpacity
                      key={mins}
                      onPress={() => { setSessionLength(mins); userRepo.update({ sessionLength: mins }); }}
                      style={{
                        flex: 1, paddingVertical: spacing[2], borderRadius: 8, alignItems: 'center',
                        backgroundColor: sessionLength === mins ? colors.primary : colors.surfaceElevated,
                        borderWidth: 1, borderColor: sessionLength === mins ? colors.primary : colors.border,
                      }}
                    >
                      <Text style={[typography.caption, { color: sessionLength === mins ? colors.primaryForeground : colors.textSecondary, fontWeight: '600' }]}>
                        {mins}m
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
            {/* Tools */}
            <Text style={[typography.labelMedium, { color: colors.textTertiary, paddingLeft: 4 }]}>Tools</Text>
            <View style={{
              backgroundColor: colors.surface, borderRadius: 16,
              borderWidth: 1, borderColor: colors.border, overflow: 'hidden',
            }}>
              <TouchableOpacity
                onPress={() => router.push('/modals/plate-calculator')}
                style={{
                  flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                  paddingHorizontal: spacing[4], paddingVertical: spacing[4],
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
                  <Text style={{ fontSize: 18 }}>🏋️</Text>
                  <View>
                    <Text style={[typography.bodyMedium, { color: colors.textPrimary }]}>Plate Calculator</Text>
                    <Text style={[typography.caption, { color: colors.textTertiary }]}>Calculate plates needed for a target weight</Text>
                  </View>
                </View>
                <Text style={{ color: colors.textTertiary, fontSize: 16 }}>›</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
