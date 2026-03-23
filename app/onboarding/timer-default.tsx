import React from 'react';
import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../../src/core/ui/layout/Screen';
import { useTheme } from '../../src/core/hooks/useTheme';
import { Button } from '../../src/core/ui/components/Button';
import { TimerPresets } from '../../src/features/timer/components/TimerPresets';
import { useSettingsStore } from '../../src/core/store';
import { UserRepository } from '../../src/core/database/repositories/UserRepository';

const userRepo = new UserRepository();

export default function TimerDefaultScreen() {
  const { colors, typography, spacing } = useTheme();
  const router = useRouter();
  const { defaultRestDuration, setDefaultRestDuration, setOnboardingComplete } = useSettingsStore((s) => s);

  const handleSelect = (seconds: number) => {
    setDefaultRestDuration(seconds);
    userRepo.update({ defaultRestDuration: seconds });
  };

  const handleFinish = () => {
    setOnboardingComplete(true);
    userRepo.update({ onboardingComplete: true });
    router.replace('/');
  };

  return (
    <Screen style={{ backgroundColor: colors.background }}>
      <View style={{ flex: 1, padding: spacing[8] }}>
        <Text style={[typography.displaySmall, { color: colors.textPrimary, marginBottom: spacing[2] }]}>
          Rest Timer
        </Text>
        <Text style={[typography.bodyMedium, { color: colors.textSecondary, marginBottom: spacing[8] }]}>
          How long do you usually rest between sets?
        </Text>

        <TimerPresets onSelect={handleSelect} selected={defaultRestDuration} />

        <View style={{ flex: 1 }} />
        <Button
          label="Finish Setup"
          onPress={handleFinish}
          variant="primary"
          fullWidth
          size="lg"
          style={{ marginBottom: spacing[3] }}
        />
        <Button label="Skip" onPress={() => router.replace('/')} variant="ghost" fullWidth />
      </View>
    </Screen>
  );
}
