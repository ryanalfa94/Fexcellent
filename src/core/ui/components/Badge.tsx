import React from 'react';
import { View, Text, ViewStyle } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

type BadgeVariant = 'primary' | 'success' | 'warning' | 'error' | 'neutral';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  style?: ViewStyle;
}

export function Badge({ label, variant = 'primary', style }: BadgeProps) {
  const { colors, typography, spacing, borderRadius } = useTheme();

  const bgMap: Record<BadgeVariant, string> = {
    primary: colors.primary + '22',
    success: colors.success + '22',
    warning: colors.warning + '22',
    error: colors.error + '22',
    neutral: colors.border,
  };
  const textMap: Record<BadgeVariant, string> = {
    primary: colors.primary,
    success: colors.success,
    warning: colors.warning,
    error: colors.error,
    neutral: colors.textSecondary,
  };

  return (
    <View
      style={[
        {
          backgroundColor: bgMap[variant],
          borderRadius: borderRadius.full,
          paddingVertical: spacing[0] + 2,
          paddingHorizontal: spacing[2],
          alignSelf: 'flex-start',
        },
        style,
      ]}
    >
      <Text style={[typography.labelSmall, { color: textMap[variant] }]}>{label}</Text>
    </View>
  );
}
