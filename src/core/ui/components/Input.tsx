import React, { forwardRef } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  ViewStyle,
  TextInputProps,
} from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  containerStyle?: ViewStyle;
}

export const Input = forwardRef<TextInput, InputProps>(function Input(
  { label, error, hint, containerStyle, style, ...props },
  ref
) {
  const { colors, typography, spacing, borderRadius } = useTheme();

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? (
        <Text style={[typography.labelMedium, { color: colors.textSecondary, marginBottom: spacing[1] }]}>
          {label}
        </Text>
      ) : null}
      <TextInput
        ref={ref}
        style={[
          typography.bodyMedium,
          {
            backgroundColor: colors.inputBackground,
            borderWidth: 1.5,
            borderColor: error ? colors.error : colors.inputBorder,
            borderRadius: borderRadius.md,
            paddingHorizontal: spacing[3],
            paddingVertical: spacing[2],
            color: colors.inputText,
            minHeight: 44,
          },
          style,
        ]}
        placeholderTextColor={colors.inputPlaceholder}
        {...props}
      />
      {error ? (
        <Text style={[typography.caption, { color: colors.error, marginTop: spacing[1] }]}>
          {error}
        </Text>
      ) : hint ? (
        <Text style={[typography.caption, { color: colors.textTertiary, marginTop: spacing[1] }]}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    width: '100%',
  } as ViewStyle,
});
