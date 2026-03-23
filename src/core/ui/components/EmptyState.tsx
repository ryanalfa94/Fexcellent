import React from 'react';
import { View, Text, ViewStyle } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { Button } from './Button';

interface EmptyStateProps {
  title: string;
  message: string;
  ctaLabel?: string;
  onCta?: () => void;
  style?: ViewStyle;
}

export function EmptyState({ title, message, ctaLabel, onCta, style }: EmptyStateProps) {
  const { colors, typography, spacing } = useTheme();

  return (
    <View
      style={[
        {
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: spacing[8],
          paddingVertical: spacing[12],
        },
        style,
      ]}
    >
      {/* Placeholder for illustration — replace with Lottie/SVG */}
      <View
        style={{
          width: 80,
          height: 80,
          borderRadius: 40,
          backgroundColor: colors.primary + '15',
          marginBottom: spacing[5],
        }}
      />
      <Text
        style={[typography.headingSmall, { color: colors.textPrimary, textAlign: 'center', marginBottom: spacing[2] }]}
      >
        {title}
      </Text>
      <Text
        style={[typography.bodyMedium, { color: colors.textSecondary, textAlign: 'center', marginBottom: spacing[6] }]}
      >
        {message}
      </Text>
      {ctaLabel && onCta ? (
        <Button label={ctaLabel} onPress={onCta} size="md" />
      ) : null}
    </View>
  );
}
