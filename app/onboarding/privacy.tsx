import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../../src/core/ui/layout/Screen';
import { useTheme } from '../../src/core/hooks/useTheme';
import { Button } from '../../src/core/ui/components/Button';

const DATA_POINTS = [
  { icon: '🏋️', label: 'Workout history', detail: 'Exercises, sets, reps, and weights you log' },
  { icon: '📊', label: 'Personal records', detail: 'Your best lifts, tracked automatically' },
  { icon: '⚖️', label: 'Body metrics', detail: 'Weight entries you choose to log' },
  { icon: '🎯', label: 'Fitness preferences', detail: 'Goals, experience level, rest durations' },
];

export default function PrivacyScreen() {
  const { colors, typography, spacing, borderRadius } = useTheme();
  const router = useRouter();

  return (
    <Screen style={{ backgroundColor: colors.background }}>
      <ScrollView
        contentContainerStyle={{ padding: spacing[8], paddingBottom: spacing[4] }}
        showsVerticalScrollIndicator={false}
      >
        {/* Icon */}
        <View style={{ alignItems: 'center', marginBottom: spacing[6] }}>
          <View style={{
            width: 72, height: 72, borderRadius: 36,
            backgroundColor: colors.primary + '18',
            alignItems: 'center', justifyContent: 'center',
            marginBottom: spacing[4],
          }}>
            <Text style={{ fontSize: 34 }}>🔒</Text>
          </View>
          <Text style={[typography.displaySmall, { color: colors.textPrimary, fontWeight: '700', textAlign: 'center' }]}>
            Your data stays with you
          </Text>
          <Text style={[typography.bodyMedium, { color: colors.textSecondary, textAlign: 'center', marginTop: spacing[2] }]}>
            Everything Flexcellent stores lives only on this device. Nothing is uploaded to servers or shared with anyone.
          </Text>
        </View>

        {/* What we store */}
        <Text style={[typography.labelMedium, { color: colors.textTertiary, marginBottom: spacing[3] }]}>
          WHAT'S STORED LOCALLY ON YOUR DEVICE
        </Text>
        <View style={{ gap: spacing[2], marginBottom: spacing[6] }}>
          {DATA_POINTS.map(({ icon, label, detail }) => (
            <View
              key={label}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing[3],
                backgroundColor: colors.surface,
                borderRadius: borderRadius.lg,
                padding: spacing[4],
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Text style={{ fontSize: 22, width: 32, textAlign: 'center' }}>{icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '600' }]}>{label}</Text>
                <Text style={[typography.caption, { color: colors.textTertiary, marginTop: 1 }]}>{detail}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Guarantees */}
        <View style={{
          backgroundColor: colors.primary + '10',
          borderRadius: borderRadius.lg,
          borderWidth: 1,
          borderColor: colors.primary + '30',
          padding: spacing[4],
          gap: spacing[2],
          marginBottom: spacing[8],
        }}>
          {[
            '✓  No account or sign-up required',
            '✓  No data sent to any server',
            '✓  No ads, no tracking, no analytics',
            '✓  Delete everything anytime from your device',
          ].map((line) => (
            <Text key={line} style={[typography.bodySmall, { color: colors.primary, fontWeight: '500' }]}>
              {line}
            </Text>
          ))}
        </View>

        <Button
          label="Got it, let's go"
          onPress={() => router.push('/onboarding/units')}
          variant="primary"
          fullWidth
          size="lg"
        />

        <Text style={[typography.caption, { color: colors.textTertiary, textAlign: 'center', marginTop: spacing[4] }]}>
          By continuing you acknowledge that your fitness data is stored locally on this device.
        </Text>
      </ScrollView>
    </Screen>
  );
}
