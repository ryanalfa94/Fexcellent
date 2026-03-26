import React from 'react';
import { ScrollView, View, ViewStyle, ScrollViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';

interface ScreenProps {
  children: React.ReactNode;
  scrollable?: boolean;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
  scrollViewProps?: Omit<ScrollViewProps, 'children'>;
}

export function Screen({
  children,
  scrollable = false,
  style,
  contentStyle,
  scrollViewProps,
}: ScreenProps) {
  const { colors } = useTheme();

  const baseStyle: ViewStyle = {
    flex: 1,
    backgroundColor: colors.background,
  };

  if (scrollable) {
    return (
      <SafeAreaView style={[baseStyle, style]}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[{ flexGrow: 1 }, contentStyle]}
          {...scrollViewProps}
        >
          {children}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[baseStyle, style]}>
      <View style={[{ flex: 1 }, contentStyle]}>{children}</View>
    </SafeAreaView>
  );
}
