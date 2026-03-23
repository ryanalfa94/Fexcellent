import React from 'react';
import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../../src/core/ui/layout/Screen';
import { useTheme } from '../../src/core/hooks/useTheme';
import { Button } from '../../src/core/ui/components/Button';

export default function WelcomeScreen() {
  const { colors, typography, spacing } = useTheme();
  const router = useRouter();

  return (
    <Screen style={{ backgroundColor: colors.background }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing[8] }}>
        <Text style={[typography.displayLarge, { color: colors.primary, marginBottom: spacing[2], textAlign: 'center' }]}>
          Flexcellent
        </Text>
        <Text style={[typography.headingMedium, { color: colors.textSecondary, textAlign: 'center', marginBottom: spacing[12] }]}>
          Build fast. Log clean. Lift heavy.
        </Text>
        <Button
          label="Get Started"
          onPress={() => router.push('/onboarding/units')}
          variant="primary"
          fullWidth
          size="lg"
          style={{ marginBottom: spacing[3] }}
        />
        <Button
          label="Skip"
          onPress={() => router.replace('/')}
          variant="ghost"
          fullWidth
        />
      </View>
    </Screen>
  );
}
