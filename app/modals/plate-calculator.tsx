import React, { useState, useMemo } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/core/hooks/useTheme';
import { useSettingsStore } from '../../src/core/store';
import { ms } from '../../src/core/utils/responsive';

// Standard plate sets by unit
const KG_PLATES = [25, 20, 15, 10, 5, 2.5, 1.25];
const LBS_PLATES = [45, 35, 25, 10, 5, 2.5];

function calcPlates(
  targetWeight: number,
  barWeight: number,
  plates: number[]
): { plate: number; count: number }[] | null {
  const perSide = (targetWeight - barWeight) / 2;
  if (perSide < 0) return null;

  const result: { plate: number; count: number }[] = [];
  let remaining = perSide;

  for (const plate of plates) {
    if (remaining <= 0) break;
    const count = Math.floor(remaining / plate);
    if (count > 0) {
      result.push({ plate, count });
      remaining -= plate * count;
    }
  }

  // If there's significant remaining weight we can't represent, return null
  if (remaining > 0.1) return null;
  return result;
}

export default function PlateCalculatorModal() {
  const router = useRouter();
  const { colors, typography, spacing } = useTheme();
  const weightUnit = useSettingsStore((s) => s.weightUnit);

  const defaultBar = weightUnit === 'kg' ? '20' : '45';
  const [targetInput, setTargetInput] = useState('');
  const [barInput, setBarInput] = useState(defaultBar);

  const plates = weightUnit === 'kg' ? KG_PLATES : LBS_PLATES;

  const result = useMemo(() => {
    const target = parseFloat(targetInput);
    const bar = parseFloat(barInput);
    if (isNaN(target) || isNaN(bar) || target <= 0) return null;
    return calcPlates(target, bar, plates);
  }, [targetInput, barInput, plates]);

  const totalLoaded = useMemo(() => {
    const bar = parseFloat(barInput) || 0;
    if (!result) return bar;
    const platesWeight = result.reduce((sum, r) => sum + r.plate * r.count * 2, 0);
    return bar + platesWeight;
  }, [result, barInput]);

  const QuickWeight = ({ w }: { w: number }) => (
    <TouchableOpacity
      onPress={() => setTargetInput(String(w))}
      style={{
        paddingHorizontal: spacing[3], paddingVertical: spacing[2],
        borderRadius: 8, borderWidth: 1,
        borderColor: parseFloat(targetInput) === w ? colors.primary : colors.border,
        backgroundColor: parseFloat(targetInput) === w ? colors.primary + '20' : colors.surface,
      }}
    >
      <Text style={[typography.labelSmall, {
        color: parseFloat(targetInput) === w ? colors.primary : colors.textSecondary,
        fontWeight: '600',
      }]}>
        {w}
      </Text>
    </TouchableOpacity>
  );

  const quickWeights = weightUnit === 'kg'
    ? [60, 80, 100, 120, 140, 160]
    : [135, 185, 225, 275, 315, 365];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Header */}
        <View style={{
          flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
          paddingHorizontal: spacing[5], paddingTop: spacing[4], paddingBottom: spacing[3],
          borderBottomWidth: 1, borderBottomColor: colors.border,
        }}>
          <TouchableOpacity
            onPress={() => router.back()}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={{
              width: ms(32), height: ms(32), borderRadius: ms(16),
              backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
              alignItems: 'center', justifyContent: 'center',
            }}
          >
            <Text style={{ color: colors.textSecondary, fontSize: 16, fontWeight: '600' }}>✕</Text>
          </TouchableOpacity>
          <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '700' }]}>
            🏋️ Plate Calculator
          </Text>
          <View style={{ width: ms(32) }} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: spacing[5], gap: spacing[5] }}
        >
          {/* Inputs */}
          <View style={{ gap: spacing[3] }}>
            <View style={{ gap: spacing[2] }}>
              <Text style={[typography.labelMedium, { color: colors.textTertiary }]}>Target Weight ({weightUnit})</Text>
              <TextInput
                value={targetInput}
                onChangeText={setTargetInput}
                placeholder={`e.g. ${weightUnit === 'kg' ? '100' : '225'}`}
                placeholderTextColor={colors.textTertiary}
                keyboardType="decimal-pad"
                style={[typography.headingMedium, {
                  color: colors.textPrimary,
                  backgroundColor: colors.surface,
                  borderRadius: 12, borderWidth: 1, borderColor: colors.border,
                  paddingHorizontal: spacing[4], paddingVertical: spacing[3],
                  minHeight: 52,
                }]}
              />
            </View>

            {/* Quick select buttons */}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] }}>
              {quickWeights.map((w) => <QuickWeight key={w} w={w} />)}
            </View>

            <View style={{ gap: spacing[2] }}>
              <Text style={[typography.labelMedium, { color: colors.textTertiary }]}>Bar Weight ({weightUnit})</Text>
              <View style={{ flexDirection: 'row', gap: spacing[2] }}>
                {(weightUnit === 'kg' ? ['15', '20'] : ['35', '45']).map((bw) => (
                  <TouchableOpacity
                    key={bw}
                    onPress={() => setBarInput(bw)}
                    style={{
                      paddingHorizontal: spacing[4], paddingVertical: spacing[2],
                      borderRadius: 8, borderWidth: 1,
                      borderColor: barInput === bw ? colors.primary : colors.border,
                      backgroundColor: barInput === bw ? colors.primary + '20' : colors.surface,
                    }}
                  >
                    <Text style={[typography.labelMedium, {
                      color: barInput === bw ? colors.primary : colors.textSecondary,
                      fontWeight: '600',
                    }]}>
                      {bw} {weightUnit}
                    </Text>
                  </TouchableOpacity>
                ))}
                <TextInput
                  value={barInput}
                  onChangeText={setBarInput}
                  keyboardType="decimal-pad"
                  style={[typography.bodyMedium, {
                    flex: 1, color: colors.textPrimary,
                    backgroundColor: colors.surface, borderRadius: 8,
                    borderWidth: 1, borderColor: colors.border,
                    paddingHorizontal: spacing[3], minHeight: 40, textAlign: 'center',
                  }]}
                />
              </View>
            </View>
          </View>

          {/* Result */}
          {targetInput.length > 0 && (
            <View style={{
              backgroundColor: colors.surface, borderRadius: 16,
              borderWidth: 1, borderColor: colors.border, overflow: 'hidden',
            }}>
              {/* Total weight confirmation */}
              <View style={{
                backgroundColor: colors.primary + '15',
                paddingHorizontal: spacing[4], paddingVertical: spacing[3],
                borderBottomWidth: 1, borderBottomColor: colors.border,
                flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '600' }]}>
                  Total on bar
                </Text>
                <Text style={[typography.headingSmall, { color: colors.primary, fontWeight: '700' }]}>
                  {totalLoaded} {weightUnit}
                </Text>
              </View>

              {result === null ? (
                <View style={{ padding: spacing[5], alignItems: 'center' }}>
                  <Text style={{ fontSize: 32, marginBottom: spacing[2] }}>⚠️</Text>
                  <Text style={[typography.bodySmall, { color: colors.textTertiary, textAlign: 'center' }]}>
                    {parseFloat(targetInput) <= parseFloat(barInput)
                      ? `Target must be greater than bar weight (${barInput} ${weightUnit})`
                      : "Can't make this weight with standard plates"}
                  </Text>
                </View>
              ) : result.length === 0 ? (
                <View style={{ padding: spacing[4], alignItems: 'center' }}>
                  <Text style={[typography.bodyMedium, { color: colors.textSecondary }]}>
                    Just the bar ({barInput} {weightUnit})
                  </Text>
                </View>
              ) : (
                <View style={{ padding: spacing[4], gap: spacing[3] }}>
                  <Text style={[typography.labelSmall, { color: colors.textTertiary }]}>PLATES PER SIDE</Text>
                  {result.map(({ plate, count }) => (
                    <View
                      key={plate}
                      style={{
                        flexDirection: 'row', alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <View style={{ flexDirection: 'row', gap: spacing[2], alignItems: 'center' }}>
                        {/* Visual plate representation */}
                        {Array.from({ length: Math.min(count, 4) }).map((_, i) => (
                          <View
                            key={i}
                            style={{
                              width: plate >= 20 ? 20 : plate >= 10 ? 16 : 12,
                              height: plate >= 20 ? 40 : plate >= 10 ? 32 : 24,
                              borderRadius: 4,
                              backgroundColor: colors.primary + (plate >= 20 ? 'FF' : plate >= 10 ? 'CC' : '88'),
                              alignItems: 'center', justifyContent: 'center',
                            }}
                          />
                        ))}
                        {count > 4 && (
                          <Text style={[typography.caption, { color: colors.textTertiary }]}>+{count - 4}</Text>
                        )}
                      </View>
                      <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '600' }]}>
                        {count} × {plate} {weightUnit}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
