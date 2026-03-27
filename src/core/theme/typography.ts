import { TextStyle } from 'react-native';
import { moderateScale } from '../utils/responsive';

// Font sizes scale gently (factor 0.15) so text stays readable on all screen sizes
const f = (size: number) => moderateScale(size, 0.15);

export const fontSizes = {
  xs:   f(10),
  sm:   f(12),
  base: f(13),
  md:   f(14),
  lg:   f(16),
  xl:   f(20),
  '2xl': f(22),
  '3xl': f(26),
  '4xl': f(32),
} as const;

export const fontWeights = {
  regular:   '400' as TextStyle['fontWeight'],
  medium:    '500' as TextStyle['fontWeight'],
  semibold:  '600' as TextStyle['fontWeight'],
  bold:      '700' as TextStyle['fontWeight'],
  extrabold: '800' as TextStyle['fontWeight'],
} as const;

export const fontFamilies = {
  regular:   'Nunito_400Regular',
  medium:    'Nunito_500Medium',
  semibold:  'Nunito_600SemiBold',
  bold:      'Nunito_700Bold',
  extrabold: 'Nunito_800ExtraBold',
} as const;

export const lineHeights = {
  tight:   1.2,
  snug:    1.35,
  normal:  1.5,
  relaxed: 1.65,
} as const;

export const typography = {
  displayLarge: {
    fontSize: fontSizes['4xl'],
    fontFamily: fontFamilies.bold,
    lineHeight: fontSizes['4xl'] * lineHeights.tight,
  } satisfies TextStyle,
  displayMedium: {
    fontSize: fontSizes['3xl'],
    fontFamily: fontFamilies.bold,
    lineHeight: fontSizes['3xl'] * lineHeights.tight,
  } satisfies TextStyle,
  displaySmall: {
    fontSize: fontSizes['2xl'],
    fontFamily: fontFamilies.bold,
    lineHeight: fontSizes['2xl'] * lineHeights.tight,
  } satisfies TextStyle,
  headingLarge: {
    fontSize: fontSizes.xl,
    fontFamily: fontFamilies.semibold,
    lineHeight: fontSizes.xl * lineHeights.snug,
  } satisfies TextStyle,
  headingMedium: {
    fontSize: fontSizes.lg,
    fontFamily: fontFamilies.semibold,
    lineHeight: fontSizes.lg * lineHeights.snug,
  } satisfies TextStyle,
  headingSmall: {
    fontSize: fontSizes.md,
    fontFamily: fontFamilies.semibold,
    lineHeight: fontSizes.md * lineHeights.snug,
  } satisfies TextStyle,
  bodyLarge: {
    fontSize: fontSizes.md,
    fontFamily: fontFamilies.regular,
    lineHeight: fontSizes.md * lineHeights.normal,
  } satisfies TextStyle,
  bodyMedium: {
    fontSize: fontSizes.base,
    fontFamily: fontFamilies.regular,
    lineHeight: fontSizes.base * lineHeights.normal,
  } satisfies TextStyle,
  bodySmall: {
    fontSize: fontSizes.sm,
    fontFamily: fontFamilies.regular,
    lineHeight: fontSizes.sm * lineHeights.normal,
  } satisfies TextStyle,
  labelLarge: {
    fontSize: fontSizes.base,
    fontFamily: fontFamilies.medium,
    lineHeight: fontSizes.base * lineHeights.snug,
  } satisfies TextStyle,
  labelMedium: {
    fontSize: fontSizes.sm,
    fontFamily: fontFamilies.medium,
    lineHeight: fontSizes.sm * lineHeights.snug,
  } satisfies TextStyle,
  labelSmall: {
    fontSize: fontSizes.xs,
    fontFamily: fontFamilies.medium,
    lineHeight: fontSizes.xs * lineHeights.snug,
  } satisfies TextStyle,
  caption: {
    fontSize: fontSizes.xs,
    fontFamily: fontFamilies.regular,
    lineHeight: fontSizes.xs * lineHeights.normal,
  } satisfies TextStyle,
  timerDisplay: {
    fontSize: fontSizes['4xl'],
    fontFamily: fontFamilies.bold,
    lineHeight: fontSizes['4xl'] * lineHeights.tight,
    letterSpacing: -1,
  } satisfies TextStyle,
} as const;
