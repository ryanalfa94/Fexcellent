import React from 'react';
import { View, ViewStyle } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  elevated?: boolean;
}

export function Card({ children, style, elevated = false }: CardProps) {
  const { colors, borderRadius, shadows, spacing } = useTheme();

  return (
    <View
      style={[
        {
          backgroundColor: colors.cardBackground,
          borderRadius: borderRadius.lg,
          borderWidth: 1,
          borderColor: colors.cardBorder,
          padding: spacing[4],
          ...(elevated ? shadows.md : shadows.sm),
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
