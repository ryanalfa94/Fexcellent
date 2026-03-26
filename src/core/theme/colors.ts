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
  // Brand — Electric Amber
  brandPrimary: '#F97316',
  brandPrimaryLight: '#FB923C',
  brandPrimaryDark: '#EA580C',
  // Accents
  accentGreen: '#22C55E',    // success / beginner level
  accentRed: '#EF4444',
  accentOrange: '#FF6B35',
  accentBlue: '#38BDF8',
  accentPurple: '#A78BFA',
  accentYellow: '#EAB308',
  white: '#FFFFFF',
  black: '#000000',
  // Neutral grays (cool)
  gray400: '#9CA3AF',
  gray500: '#6B7280',
  gray600: '#4B5563',
  gray900: '#111827',
  // Warm neutrals (stone)
  stone400: '#A8A29E',
  stone500: '#78716C',
  stone600: '#57534E',
  stoneDeep: '#1C0A00',
  // Amber tints (light mode)
  amber50: '#FFF7ED',
  amber100: '#FFEDD5',
  amber200: '#FED7AA',
  amber300: '#FDBA74',
  // Warm darks (dark mode)
  warmBlack: '#0C0A09',
  warm100: '#161210',
  warm200: '#211A16',
  warm300: '#2E231C',
  warm400: '#3D2F26',
  warmTab: '#0F0D0B',
};

export const lightColors: ColorTokens = {
  background: palette.amber50,       // warm cream — energetic base
  surface: palette.white,
  surfaceElevated: '#FFFBF5',
  border: palette.amber200,          // amber border — ties to brand
  borderStrong: palette.amber300,
  textPrimary: palette.stoneDeep,    // warm very dark
  textSecondary: palette.stone600,
  textTertiary: palette.stone400,
  textInverse: palette.white,
  primary: palette.brandPrimary,
  primaryLight: palette.brandPrimaryLight,
  primaryDark: palette.brandPrimaryDark,
  primaryForeground: palette.white,  // white on amber
  success: palette.accentGreen,
  error: palette.accentRed,
  warning: palette.accentYellow,
  info: palette.accentBlue,
  tabBarBackground: palette.white,
  tabBarBorder: palette.amber200,
  tabBarActive: palette.brandPrimary,
  tabBarInactive: palette.stone400,
  inputBackground: palette.amber50,
  inputBorder: palette.amber200,
  inputBorderFocused: palette.brandPrimary,
  inputText: palette.stoneDeep,
  inputPlaceholder: palette.stone400,
  cardBackground: palette.white,
  cardBorder: palette.amber200,
  skeletonBase: palette.amber200,
  skeletonHighlight: palette.amber50,
};

export const darkColors: ColorTokens = {
  background: palette.warmBlack,     // barely-warm black
  surface: palette.warm100,
  surfaceElevated: palette.warm200,
  border: palette.warm300,
  borderStrong: palette.warm400,
  textPrimary: '#FAFAF9',            // warm white
  textSecondary: palette.stone400,
  textTertiary: palette.stone500,
  textInverse: palette.stoneDeep,
  primary: palette.brandPrimary,
  primaryLight: palette.brandPrimaryLight,
  primaryDark: palette.brandPrimaryDark,
  primaryForeground: palette.white,
  success: palette.accentGreen,
  error: palette.accentRed,
  warning: palette.accentYellow,
  info: palette.accentBlue,
  tabBarBackground: palette.warmTab,
  tabBarBorder: palette.warm300,
  tabBarActive: palette.brandPrimary,
  tabBarInactive: palette.stone500,
  inputBackground: palette.warm200,
  inputBorder: palette.warm300,
  inputBorderFocused: palette.brandPrimary,
  inputText: '#FAFAF9',
  inputPlaceholder: palette.stone500,
  cardBackground: palette.warm100,
  cardBorder: palette.warm300,
  skeletonBase: palette.warm300,
  skeletonHighlight: palette.warm200,
};
