import { useColorScheme } from 'react-native';
import { lightTheme, darkTheme, Theme } from '../theme';
import { useSettingsStore } from '../store';

export function useTheme(): Theme {
  const systemScheme = useColorScheme();
  const darkMode = useSettingsStore((s) => s.darkMode);

  if (darkMode === 'dark') return darkTheme;
  if (darkMode === 'light') return lightTheme;
  // 'auto' — follow system
  return systemScheme === 'dark' ? darkTheme : lightTheme;
}
