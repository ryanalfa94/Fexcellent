import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../../core/hooks/useTheme';
import { TIMER_PRESETS_SECONDS } from '../types/timer.types';
import { formatTimerDisplay } from '../../../core/utils/formatters';

interface TimerPresetsProps {
  onSelect: (seconds: number) => void;
  selected?: number;
}

export function TimerPresets({ onSelect, selected }: TimerPresetsProps) {
  const { colors, typography, spacing, borderRadius } = useTheme();

  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2], justifyContent: 'center' }}>
      {TIMER_PRESETS_SECONDS.map((seconds) => {
        const isActive = selected === seconds;
        return (
          <TouchableOpacity
            key={seconds}
            onPress={() => onSelect(seconds)}
            style={[
              {
                paddingVertical: spacing[2],
                paddingHorizontal: spacing[3],
                borderRadius: borderRadius.full,
                borderWidth: 1.5,
                borderColor: isActive ? colors.primary : colors.border,
                backgroundColor: isActive ? colors.primary + '15' : 'transparent',
                minWidth: 60,
                alignItems: 'center',
                minHeight: 44,
                justifyContent: 'center',
              },
            ]}
          >
            <Text
              style={[
                typography.labelMedium,
                { color: isActive ? colors.primary : colors.textSecondary },
              ]}
            >
              {formatTimerDisplay(seconds)}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
