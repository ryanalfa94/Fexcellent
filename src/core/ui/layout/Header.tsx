import React from 'react';
import { View, Text, TouchableOpacity, ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';

interface HeaderProps {
  title: string;
  showBack?: boolean;
  rightAction?: React.ReactNode;
  style?: ViewStyle;
}

export function Header({ title, showBack = false, rightAction, style }: HeaderProps) {
  const { colors, typography, spacing } = useTheme();
  const router = useRouter();

  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: spacing[4],
          paddingVertical: spacing[3],
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
          backgroundColor: colors.surface,
        },
        style,
      ]}
    >
      {showBack ? (
        <TouchableOpacity
          onPress={() => router.back()}
          style={{ marginRight: spacing[3], minWidth: 44, minHeight: 44, justifyContent: 'center' }}
        >
          <Text style={[typography.headingMedium, { color: colors.primary }]}>‹</Text>
        </TouchableOpacity>
      ) : (
        <View style={{ width: 44 }} />
      )}
      <Text
        style={[typography.headingSmall, { color: colors.textPrimary, flex: 1, textAlign: 'center' }]}
        numberOfLines={1}
      >
        {title}
      </Text>
      <View style={{ width: 44, alignItems: 'flex-end' }}>{rightAction ?? null}</View>
    </View>
  );
}
