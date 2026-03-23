import { Platform, ViewStyle } from 'react-native';

function shadow(
  elevation: number,
  color = '#000',
  offsetY = 2,
  radius = 4,
  opacity = 0.12
): ViewStyle {
  if (Platform.OS === 'ios') {
    return {
      shadowColor: color,
      shadowOffset: { width: 0, height: offsetY },
      shadowOpacity: opacity,
      shadowRadius: radius,
    };
  }
  return { elevation };
}

export const shadows = {
  none: {},
  sm: shadow(2, '#000', 1, 2, 0.08),
  md: shadow(4, '#000', 2, 6, 0.12),
  lg: shadow(8, '#000', 4, 12, 0.16),
  xl: shadow(12, '#000', 6, 16, 0.2),
} as const;
