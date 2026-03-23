// Typed route params for Expo Router
// Use with useLocalSearchParams<RouteParams['workout/[id]']>()

export type RouteParams = {
  'workout/[id]': { id: string };
  'onboarding/welcome': Record<string, never>;
  'onboarding/units': Record<string, never>;
  'onboarding/goals': Record<string, never>;
  'onboarding/timer-default': Record<string, never>;
};

export type TabRoute = '/' | '/history' | '/progress' | '/templates' | '/profile';
