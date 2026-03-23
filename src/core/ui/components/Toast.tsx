import React, { useEffect, useRef } from 'react';
import { Animated, Text, View, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastMessage {
  id: string;
  message: string;
  type?: ToastType;
  duration?: number;
}

interface ToastProps {
  toast: ToastMessage;
  onDismiss: (id: string) => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  const { colors, typography, spacing, borderRadius, shadows } = useTheme();
  const opacity = useRef(new Animated.Value(0)).current;
  const type = toast.type ?? 'info';

  const bgMap: Record<ToastType, string> = {
    success: colors.success,
    error: colors.error,
    warning: colors.warning,
    info: colors.primary,
  };

  useEffect(() => {
    Animated.sequence([
      Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.delay(toast.duration ?? 3000),
      Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => onDismiss(toast.id));
  }, [opacity, toast, onDismiss]);

  return (
    <Animated.View
      style={[
        {
          backgroundColor: bgMap[type],
          borderRadius: borderRadius.lg,
          paddingVertical: spacing[3],
          paddingHorizontal: spacing[4],
          marginHorizontal: spacing[4],
          marginBottom: spacing[2],
          ...shadows.lg,
          opacity,
        },
      ]}
    >
      <Text style={[typography.labelMedium, { color: '#fff' }]}>{toast.message}</Text>
    </Animated.View>
  );
}
