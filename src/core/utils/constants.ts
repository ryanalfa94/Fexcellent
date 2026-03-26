export const APP_NAME = 'Flexcellent';
export const APP_VERSION = '1.0.0';

export const TIMER_STORAGE_KEY = '@flexcellent/timer_state';
export const WORKOUT_REMINDER_KEY = '@flexcellent/workout_reminder';

export const BACKGROUND_TIMER_TASK = 'FLEXCELLENT_TIMER_TASK';
export const TIMER_NOTIFICATION_ID = 'rest-timer-complete';
export const WORKOUT_REMINDER_NOTIFICATION_ID = 'workout-reminder';

export const MIN_TAP_TARGET = 44;
export const MAX_SCREEN_LINES = 200;

export const DEFAULT_REST_DURATION = 90; // seconds
export const MAX_RPE = 10;
export const MIN_RPE = 1;

export const WORKOUT_TYPES = [
  { value: 'push', label: 'Push' },
  { value: 'pull', label: 'Pull' },
  { value: 'legs', label: 'Legs' },
  { value: 'upper', label: 'Upper' },
  { value: 'lower', label: 'Lower' },
  { value: 'full_body', label: 'Full Body' },
  { value: 'cardio', label: 'Cardio' },
  { value: 'custom', label: 'Custom' },
] as const;

export const MUSCLE_GROUPS = [
  { value: 'chest', label: 'Chest' },
  { value: 'back', label: 'Back' },
  { value: 'shoulders', label: 'Shoulders' },
  { value: 'biceps', label: 'Biceps' },
  { value: 'triceps', label: 'Triceps' },
  { value: 'forearms', label: 'Forearms' },
  { value: 'core', label: 'Core' },
  { value: 'quadriceps', label: 'Quads' },
  { value: 'hamstrings', label: 'Hamstrings' },
  { value: 'glutes', label: 'Glutes' },
  { value: 'legs', label: 'Legs' },
  { value: 'cardio', label: 'Cardio' },
  { value: 'full_body', label: 'Full Body' },
  { value: 'other', label: 'Other' },
] as const;

export const EXERCISE_LEVELS = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'expert', label: 'Expert' },
] as const;
