import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { useTheme } from '../../hooks/useTheme';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
  textStyle,
}: ButtonProps) {
  const { colors, borderRadius, typography } = useTheme();

  const containerStyles: ViewStyle[] = [
    styles.base,
    sizeContainerMap[size],
    fullWidth ? styles.fullWidth : {},
    variant === 'primary'
      ? { backgroundColor: colors.primary }
      : variant === 'secondary'
      ? { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.primary }
      : variant === 'destructive'
      ? { backgroundColor: colors.error }
      : { backgroundColor: 'transparent' },
    { borderRadius: borderRadius.lg },
    (disabled || loading) ? { opacity: 0.5 } : {},
    style ?? {},
  ];

  const labelStyles: TextStyle[] = [
    typography.labelLarge,
    variant === 'primary' || variant === 'destructive'
      ? { color: colors.primaryForeground }
      : variant === 'secondary'
      ? { color: colors.primary }
      : { color: colors.textPrimary },
    textStyle ?? {},
  ];

  return (
    <TouchableOpacity
      style={containerStyles}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.75}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'ghost' || variant === 'secondary' ? colors.primary : colors.primaryForeground}
        />
      ) : (
        <Text style={labelStyles}>{label}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    minHeight: 44,
  } as ViewStyle,
  fullWidth: {
    width: '100%',
  } as ViewStyle,
});

const sizeContainerMap: Record<ButtonSize, ViewStyle> = {
  sm: { paddingVertical: 8, paddingHorizontal: 16, minHeight: 36 },
  md: { paddingVertical: 12, paddingHorizontal: 20, minHeight: 44 },
  lg: { paddingVertical: 16, paddingHorizontal: 28, minHeight: 52 },
};
