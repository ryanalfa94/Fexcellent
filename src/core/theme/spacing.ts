import { moderateScale } from '../utils/responsive';

const ms = moderateScale;

export const spacing = {
  0:  0,
  1:  ms(4),
  2:  ms(8),
  3:  ms(12),
  4:  ms(16),
  5:  ms(20),
  6:  ms(24),
  7:  ms(28),
  8:  ms(32),
  10: ms(40),
  12: ms(48),
  16: ms(64),
  20: ms(80),
} as const;

export type SpacingKey = keyof typeof spacing;
