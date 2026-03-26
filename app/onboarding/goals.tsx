import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../../src/core/ui/layout/Screen';
import { useTheme } from '../../src/core/hooks/useTheme';
import { Button } from '../../src/core/ui/components/Button';
import { useSettingsStore } from '../../src/core/store';
import { UserRepository } from '../../src/core/database/repositories/UserRepository';
import { FitnessGoal, FitnessLevel, SessionLength } from '../../src/features/workout/types/workout.types';

const userRepo = new UserRepository();

const FITNESS_GOALS: { value: FitnessGoal; label: string; sub: string }[] = [
  { value: 'strength',        label: 'Build Strength',   sub: 'Heavy lifts, low reps' },
  { value: 'muscle',          label: 'Build Muscle',     sub: 'Moderate weight, moderate reps' },
  { value: 'fat_loss',        label: 'Lose Fat',         sub: 'Lighter weight, higher reps' },
  { value: 'general_fitness', label: 'General Fitness',  sub: 'Stay active and healthy' },
];

const FITNESS_LEVELS: { value: FitnessLevel; label: string; sub: string }[] = [
  { value: 'beginner',     label: 'Beginner',     sub: 'Less than 1 year of training' },
  { value: 'intermediate', label: 'Intermediate', sub: '1–3 years of training' },
  { value: 'advanced',     label: 'Advanced',     sub: '3+ years of training' },
];

const DAYS: { value: number; label: string }[] = [
  { value: 2, label: '2x / week' },
  { value: 3, label: '3x / week' },
  { value: 4, label: '4x / week' },
  { value: 5, label: '5x / week' },
  { value: 6, label: '6x / week' },
];

const SESSION_LENGTHS: { value: SessionLength; label: string }[] = [
  { value: 30, label: '30 min' },
  { value: 45, label: '45 min' },
  { value: 60, label: '60 min' },
  { value: 90, label: '90 min' },
];

function SectionLabel({ text }: { text: string }) {
  const { typography, colors, spacing } = useTheme();
  return (
    <Text style={[typography.labelMedium, { color: colors.textTertiary, marginBottom: spacing[3], letterSpacing: 0.5 }]}>
      {text.toUpperCase()}
    </Text>
  );
}

export default function GoalsScreen() {
  const { colors, typography, spacing, borderRadius } = useTheme();
  const router = useRouter();
  const store = useSettingsStore((s) => s);

  const [fitnessGoal, setFitnessGoal] = useState<FitnessGoal | null>(store.fitnessGoal);
  const [fitnessLevel, setFitnessLevel] = useState<FitnessLevel | null>(store.fitnessLevel);
  const [days, setDays] = useState<number>(store.weeklyGoal);
  const [sessionLength, setSessionLength] = useState<SessionLength | null>(store.sessionLength);

  const canContinue = fitnessGoal !== null && fitnessLevel !== null && sessionLength !== null;

  const handleContinue = () => {
    store.setFitnessGoal(fitnessGoal!);
    store.setFitnessLevel(fitnessLevel!);
    store.setSessionLength(sessionLength!);
    store.setWeeklyGoal(days);
    userRepo.update({
      fitnessGoal: fitnessGoal!,
      fitnessLevel: fitnessLevel!,
      sessionLength: sessionLength!,
      weeklyGoal: days,
    });
    router.push('/onboarding/volume-goal');
  };

  const chipStyle = (selected: boolean) => ({
    paddingVertical: spacing[3] + 2,
    paddingHorizontal: spacing[4],
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: selected ? colors.primary : colors.border,
    backgroundColor: selected ? colors.primary + '15' : colors.surface,
    marginBottom: spacing[2],
  });

  return (
    <Screen style={{ backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ padding: spacing[6], paddingBottom: 120 }}>
        {/* Step 3 of 5 */}
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginBottom: spacing[6] }}>
          {[1,2,3,4,5].map((s) => (
            <View key={s} style={{ width: s === 3 ? 20 : 8, height: 8, borderRadius: 4, backgroundColor: s <= 3 ? colors.primary : colors.border }} />
          ))}
        </View>
        <Text style={[typography.displaySmall, { color: colors.textPrimary, marginBottom: spacing[2] }]}>
          Your Profile
        </Text>
        <Text style={[typography.bodyMedium, { color: colors.textSecondary, marginBottom: spacing[8] }]}>
          Help us tailor your experience.
        </Text>

        {/* Fitness goal */}
        <SectionLabel text="Primary goal" />
        {FITNESS_GOALS.map((g) => (
          <TouchableOpacity key={g.value} onPress={() => setFitnessGoal(g.value)} style={chipStyle(fitnessGoal === g.value)}>
            <Text style={[typography.labelMedium, { color: fitnessGoal === g.value ? colors.primary : colors.textPrimary, fontWeight: '700' }]}>
              {g.label}
            </Text>
            <Text style={[typography.caption, { color: colors.textTertiary, marginTop: 2 }]}>{g.sub}</Text>
          </TouchableOpacity>
        ))}

        <View style={{ height: spacing[6] }} />

        {/* Fitness level */}
        <SectionLabel text="Experience level" />
        {FITNESS_LEVELS.map((l) => (
          <TouchableOpacity key={l.value} onPress={() => setFitnessLevel(l.value)} style={chipStyle(fitnessLevel === l.value)}>
            <Text style={[typography.labelMedium, { color: fitnessLevel === l.value ? colors.primary : colors.textPrimary, fontWeight: '700' }]}>
              {l.label}
            </Text>
            <Text style={[typography.caption, { color: colors.textTertiary, marginTop: 2 }]}>{l.sub}</Text>
          </TouchableOpacity>
        ))}

        <View style={{ height: spacing[6] }} />

        {/* Days per week */}
        <SectionLabel text="Days per week" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2], marginBottom: spacing[6] }}>
          {DAYS.map((d) => (
            <TouchableOpacity
              key={d.value}
              onPress={() => setDays(d.value)}
              style={{
                paddingVertical: spacing[2] + 2,
                paddingHorizontal: spacing[4],
                borderRadius: borderRadius.full,
                borderWidth: 2,
                borderColor: days === d.value ? colors.primary : colors.border,
                backgroundColor: days === d.value ? colors.primary + '15' : colors.surface,
              }}
            >
              <Text style={[typography.labelMedium, { color: days === d.value ? colors.primary : colors.textPrimary }]}>
                {d.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Session length */}
        <SectionLabel text="Typical session length" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] }}>
          {SESSION_LENGTHS.map((s) => (
            <TouchableOpacity
              key={s.value}
              onPress={() => setSessionLength(s.value)}
              style={{
                paddingVertical: spacing[2] + 2,
                paddingHorizontal: spacing[4],
                borderRadius: borderRadius.full,
                borderWidth: 2,
                borderColor: sessionLength === s.value ? colors.primary : colors.border,
                backgroundColor: sessionLength === s.value ? colors.primary + '15' : colors.surface,
              }}
            >
              <Text style={[typography.labelMedium, { color: sessionLength === s.value ? colors.primary : colors.textPrimary }]}>
                {s.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Fixed footer */}
      <View style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        padding: spacing[6],
        backgroundColor: colors.background,
        borderTopWidth: 1,
        borderTopColor: colors.border,
      }}>
        <Button
          label="Continue"
          onPress={handleContinue}
          variant="primary"
          fullWidth
          size="lg"
          disabled={!canContinue}
        />
      </View>
    </Screen>
  );
}
