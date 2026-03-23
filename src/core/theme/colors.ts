export interface ColorTokens {
  background: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  borderStrong: string;

  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  textInverse: string;

  primary: string;
  primaryLight: string;
  primaryDark: string;
  primaryForeground: string;

  success: string;
  error: string;
  warning: string;
  info: string;

  tabBarBackground: string;
  tabBarBorder: string;
  tabBarActive: string;
  tabBarInactive: string;

  inputBackground: string;
  inputBorder: string;
  inputBorderFocused: string;
  inputText: string;
  inputPlaceholder: string;

  cardBackground: string;
  cardBorder: string;
  skeletonBase: string;
  skeletonHighlight: string;
}

const palette = {
  brandPrimary: '#39E87A',
  brandPrimaryLight: '#5EEF96',
  brandPrimaryDark: '#28C45A',
  accentGreen: '#39E87A',
  accentRed: '#FF4757',
  accentOrange: '#FF6B35',
  accentBlue: '#4ECDC4',
  accentPurple: '#A78BFA',
  accentYellow: '#FFD60A',
  white: '#FFFFFF',
  black: '#000000',
  gray50: '#F9FAFB',
  gray100: '#F3F4F6',
  gray200: '#E5E7EB',
  gray300: '#D1D5DB',
  gray400: '#9CA3AF',
  gray500: '#6B7280',
  gray600: '#4B5563',
  gray700: '#374151',
  gray800: '#1F2937',
  gray900: '#111827',
  dark50: '#0A0A0A',
  dark100: '#141414',
  dark200: '#1E1E1E',
  dark300: '#2A2A2A',
  dark400: '#3A3A3A',
};

export const lightColors: ColorTokens = {
  background: palette.gray50,
  surface: palette.white,
  surfaceElevated: palette.white,
  border: palette.gray200,
  borderStrong: palette.gray300,
  textPrimary: palette.gray900,
  textSecondary: palette.gray600,
  textTertiary: palette.gray400,
  textInverse: palette.white,
  primary: palette.brandPrimary,
  primaryLight: palette.brandPrimaryLight,
  primaryDark: palette.brandPrimaryDark,
  primaryForeground: palette.black,
  success: palette.accentGreen,
  error: palette.accentRed,
  warning: palette.accentOrange,
  info: palette.accentBlue,
  tabBarBackground: palette.white,
  tabBarBorder: palette.gray200,
  tabBarActive: palette.brandPrimary,
  tabBarInactive: palette.gray400,
  inputBackground: palette.gray100,
  inputBorder: palette.gray300,
  inputBorderFocused: palette.brandPrimary,
  inputText: palette.gray900,
  inputPlaceholder: palette.gray400,
  cardBackground: palette.white,
  cardBorder: palette.gray200,
  skeletonBase: palette.gray200,
  skeletonHighlight: palette.gray100,
};

export const darkColors: ColorTokens = {
  background: palette.dark50,
  surface: palette.dark100,
  surfaceElevated: palette.dark200,
  border: palette.dark300,
  borderStrong: palette.dark400,
  textPrimary: palette.white,
  textSecondary: palette.gray400,
  textTertiary: palette.gray600,
  textInverse: palette.gray900,
  primary: palette.brandPrimary,
  primaryLight: palette.brandPrimaryLight,
  primaryDark: palette.brandPrimaryDark,
  primaryForeground: palette.black,
  success: palette.accentGreen,
  error: palette.accentRed,
  warning: palette.accentOrange,
  info: palette.accentBlue,
  tabBarBackground: palette.dark100,
  tabBarBorder: palette.dark300,
  tabBarActive: palette.brandPrimary,
  tabBarInactive: palette.gray600,
  inputBackground: palette.dark200,
  inputBorder: palette.dark300,
  inputBorderFocused: palette.brandPrimary,
  inputText: palette.white,
  inputPlaceholder: palette.gray600,
  cardBackground: palette.dark100,
  cardBorder: palette.dark300,
  skeletonBase: palette.dark200,
  skeletonHighlight: palette.dark300,
};
