import { Dimensions, PixelRatio } from 'react-native';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

// Baseline design size — most mid-range Android phones sit around here
const BASE_W = 390;
const BASE_H = 844;

/**
 * Scale a value proportionally to screen width.
 * Use for widths, horizontal padding, icon sizes.
 */
export function scale(size: number): number {
  return Math.round((SCREEN_W / BASE_W) * size);
}

/**
 * Scale a value proportionally to screen height.
 * Use for vertical spacing and heights that should grow on taller screens.
 */
export function verticalScale(size: number): number {
  return Math.round((SCREEN_H / BASE_H) * size);
}

/**
 * Scale with a dampening factor so large screens don't get huge values.
 * factor=0 → no scaling, factor=1 → full proportional scaling.
 * Default factor=0.45 works well for most UI elements.
 */
export function moderateScale(size: number, factor = 0.45): number {
  return Math.round(size + (scale(size) - size) * factor);
}

/**
 * Minimum tappable size — scales with screen but never goes below 44.
 */
export const MIN_TOUCH = Math.max(44, scale(44));

/**
 * Shorthand aliases
 */
export const s = scale;
export const vs = verticalScale;
export const ms = moderateScale;
