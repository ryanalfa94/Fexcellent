import React from 'react';
import { View, Text, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../../src/core/ui/layout/Screen';
import { useTheme } from '../../src/core/hooks/useTheme';
import { Button } from '../../src/core/ui/components/Button';
import { ms } from '../../src/core/utils/responsive';

const pandaImage = require('../../assets/onboard.jpg');

export default function WelcomeScreen() {
  const { colors, typography, spacing } = useTheme();
  const router = useRouter();

  return (
    <Screen style={{ backgroundColor: colors.background }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing[8] }}>

        {/* Panda mascot */}
        <View style={{
          width: ms(240), height: ms(280),
          borderRadius: 24,
          backgroundColor: '#FFFFFF',
          overflow: 'hidden',
          marginBottom: spacing[6],
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.12,
          shadowRadius: 12,
          elevation: 6,
        }}>
          <Image
            source={pandaImage}
            style={{ width: '100%', height: '100%' }}
            resizeMode="contain"
          />
        </View>

        <Text style={[typography.displayLarge, { color: colors.textPrimary, marginBottom: spacing[2], textAlign: 'center' }]}>
          Flexcellent
        </Text>
        <Text style={[typography.headingMedium, { color: colors.textSecondary, textAlign: 'center', marginBottom: spacing[12] }]}>
          Build fast. Log clean. Lift heavy.
        </Text>

        <Button
          label="Get Started"
          onPress={() => router.push('/onboarding/privacy')}
          variant="primary"
          fullWidth
          size="lg"
        />
      </View>
    </Screen>
  );
}
