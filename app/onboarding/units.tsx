import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../../src/core/ui/layout/Screen';
import { useTheme } from '../../src/core/hooks/useTheme';
import { Button } from '../../src/core/ui/components/Button';
import { useSettingsStore } from '../../src/core/store';
import { UserRepository } from '../../src/core/database/repositories/UserRepository';
import { WeightUnit } from '../../src/features/workout/types/workout.types';

const userRepo = new UserRepository();

export default function UnitsScreen() {
  const { colors, typography, spacing, borderRadius } = useTheme();
  const router = useRouter();
  const { weightUnit, setWeightUnit } = useSettingsStore((s) => s);

  const handleSelect = (unit: WeightUnit) => {
    setWeightUnit(unit);
    userRepo.update({ weightUnit: unit });
  };

  return (
    <Screen style={{ backgroundColor: colors.background }}>
      <View style={{ flex: 1, padding: spacing[8] }}>
        {/* Step 1 of 5 */}
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginBottom: spacing[6] }}>
          {[1,2,3,4,5].map((s) => (
            <View key={s} style={{ width: s === 1 ? 20 : 8, height: 8, borderRadius: 4, backgroundColor: s === 1 ? colors.primary : colors.border }} />
          ))}
        </View>
        <Text style={[typography.displaySmall, { color: colors.textPrimary, marginBottom: spacing[2] }]}>
          Weight Unit
        </Text>
        <Text style={[typography.bodyMedium, { color: colors.textSecondary, marginBottom: spacing[8] }]}>
          Which unit do you prefer for weight?
        </Text>

        {(['kg', 'lbs'] as WeightUnit[]).map((unit) => (
          <TouchableOpacity
            key={unit}
            onPress={() => handleSelect(unit)}
            style={{
              paddingVertical: spacing[5],
              paddingHorizontal: spacing[6],
              borderRadius: borderRadius.xl,
              borderWidth: 2,
              borderColor: weightUnit === unit ? colors.primary : colors.border,
              backgroundColor: weightUnit === unit ? colors.primary + '15' : colors.surface,
              marginBottom: spacing[3],
              minHeight: 60,
              justifyContent: 'center',
            }}
          >
            <Text style={[typography.headingSmall, { color: weightUnit === unit ? colors.primary : colors.textPrimary }]}>
              {unit.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}

        <View style={{ flex: 1 }} />
        <Button
          label="Continue"
          onPress={() => router.push('/onboarding/profile-setup')}
          variant="primary"
          fullWidth
          size="lg"
        />
      </View>
    </Screen>
  );
}
