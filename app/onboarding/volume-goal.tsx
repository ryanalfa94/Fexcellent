import React, { useState } from 'react';
import { View, Text } from 'react-native';
import Slider from '@react-native-community/slider';
import { useRouter } from 'expo-router';
import { Screen } from '../../src/core/ui/layout/Screen';
import { useTheme } from '../../src/core/hooks/useTheme';
import { Button } from '../../src/core/ui/components/Button';
import { useSettingsStore } from '../../src/core/store';
import { UserRepository } from '../../src/core/database/repositories/UserRepository';
import { suggestWeeklyVolumeGoal } from '../../src/core/utils/suggestWeeklyVolumeGoal';
import { FitnessLevel, FitnessGoal, SessionLength } from '../../src/features/workout/types/workout.types';

const userRepo = new UserRepository();

const MIN = 1000;
const MAX = 100000;
const STEP = 500;

function fmtGoal(v: number): string {
  return v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export default function VolumeGoalScreen() {
  const { colors, typography, spacing, borderRadius } = useTheme();
  const router = useRouter();
  const store = useSettingsStore((s) => s);
  const weightUnit = store.weightUnit;

  const suggested = store.fitnessLevel && store.fitnessGoal && store.sessionLength
    ? suggestWeeklyVolumeGoal(
        store.fitnessLevel as FitnessLevel,
        store.fitnessGoal as FitnessGoal,
        store.sessionLength as SessionLength,
        store.weeklyGoal
      )
    : 10000;

  const [goal, setGoal] = useState(suggested);
  const isModified = goal !== suggested;

  const handleContinue = () => {
    store.setWeeklyVolumeGoal(goal);
    userRepo.update({ weeklyVolumeGoal: goal });
    router.push('/onboarding/timer-default');
  };

  return (
    <Screen style={{ backgroundColor: colors.background }}>
      <View style={{ flex: 1, padding: spacing[8] }}>
        {/* Step 4 of 5 */}
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginBottom: spacing[6] }}>
          {[1,2,3,4,5].map((s) => (
            <View key={s} style={{ width: s === 4 ? 20 : 8, height: 8, borderRadius: 4, backgroundColor: s <= 4 ? colors.primary : colors.border }} />
          ))}
        </View>
        <Text style={[typography.displaySmall, { color: colors.textPrimary, marginBottom: spacing[2] }]}>
          Weekly Volume Goal
        </Text>
        <Text style={[typography.bodyMedium, { color: colors.textSecondary, marginBottom: spacing[10] }]}>
          Based on your profile, we suggest{' '}
          <Text style={{ color: colors.primary, fontWeight: '700' }}>
            {fmtGoal(suggested)} {weightUnit}
          </Text>
          /week as your starting target. You can adjust this anytime.
        </Text>

        {/* Big number display */}
        <View style={{
          alignItems: 'center',
          paddingVertical: spacing[8],
          marginBottom: spacing[4],
          backgroundColor: colors.surface,
          borderRadius: borderRadius.xl,
          borderWidth: 1,
          borderColor: isModified ? colors.primary + '60' : colors.border,
        }}>
          <Text style={{ color: colors.textTertiary, fontSize: 11, fontWeight: '700', letterSpacing: 1.5, marginBottom: spacing[2] }}>
            WEEKLY VOLUME GOAL
          </Text>
          <Text style={{ color: colors.primary, fontSize: 42, fontWeight: '800', letterSpacing: -1 }}>
            {fmtGoal(goal)}
          </Text>
          <Text style={{ color: colors.textSecondary, fontSize: 16, fontWeight: '600', marginTop: spacing[1] }}>
            {weightUnit} / week
          </Text>
          {isModified && (
            <Text style={{ color: colors.textTertiary, fontSize: 11, marginTop: spacing[3] }}>
              Suggested: {fmtGoal(suggested)} {weightUnit}
            </Text>
          )}
        </View>

        {/* Slider */}
        <Slider
          minimumValue={MIN}
          maximumValue={MAX}
          step={STEP}
          value={goal}
          onValueChange={(v) => setGoal(v)}
          minimumTrackTintColor={colors.primary}
          maximumTrackTintColor={colors.border}
          thumbTintColor={colors.primary}
          style={{ marginHorizontal: -spacing[2] }}
        />

        {/* Range labels */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing[8] }}>
          <Text style={[typography.caption, { color: colors.textTertiary }]}>1,000 {weightUnit}</Text>
          <Text style={[typography.caption, { color: colors.textTertiary }]}>100,000 {weightUnit}</Text>
        </View>

        <View style={{ flex: 1 }} />

        <Button
          label="Continue"
          onPress={handleContinue}
          variant="primary"
          fullWidth
          size="lg"
        />
      </View>
    </Screen>
  );
}
