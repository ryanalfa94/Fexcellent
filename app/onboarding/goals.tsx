import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../../src/core/ui/layout/Screen';
import { useTheme } from '../../src/core/hooks/useTheme';
import { Button } from '../../src/core/ui/components/Button';
import { useSettingsStore } from '../../src/core/store';
import { UserRepository } from '../../src/core/database/repositories/UserRepository';

const userRepo = new UserRepository();
const GOALS = [
  { value: 2, label: '2x / week' },
  { value: 3, label: '3x / week' },
  { value: 4, label: '4x / week' },
  { value: 5, label: '5x / week' },
];

export default function GoalsScreen() {
  const { colors, typography, spacing, borderRadius } = useTheme();
  const router = useRouter();
  const { weeklyGoal, setWeeklyGoal } = useSettingsStore((s) => s);

  const handleSelect = (val: number) => {
    setWeeklyGoal(val);
    userRepo.update({ weeklyGoal: val });
  };

  return (
    <Screen style={{ backgroundColor: colors.background }}>
      <View style={{ flex: 1, padding: spacing[8] }}>
        <Text style={[typography.displaySmall, { color: colors.textPrimary, marginBottom: spacing[2] }]}>
          Weekly Goal
        </Text>
        <Text style={[typography.bodyMedium, { color: colors.textSecondary, marginBottom: spacing[8] }]}>
          How many days per week do you want to train?
        </Text>

        {GOALS.map((g) => (
          <TouchableOpacity
            key={g.value}
            onPress={() => handleSelect(g.value)}
            style={{
              paddingVertical: spacing[5],
              paddingHorizontal: spacing[6],
              borderRadius: borderRadius.xl,
              borderWidth: 2,
              borderColor: weeklyGoal === g.value ? colors.primary : colors.border,
              backgroundColor: weeklyGoal === g.value ? colors.primary + '15' : colors.surface,
              marginBottom: spacing[3],
              minHeight: 60,
              justifyContent: 'center',
            }}
          >
            <Text style={[typography.headingSmall, { color: weeklyGoal === g.value ? colors.primary : colors.textPrimary }]}>
              {g.label}
            </Text>
          </TouchableOpacity>
        ))}

        <View style={{ flex: 1 }} />
        <Button
          label="Continue"
          onPress={() => router.push('/onboarding/timer-default')}
          variant="primary"
          fullWidth
          size="lg"
          style={{ marginBottom: spacing[3] }}
        />
        <Button label="Skip" onPress={() => router.push('/onboarding/timer-default')} variant="ghost" fullWidth />
      </View>
    </Screen>
  );
}
