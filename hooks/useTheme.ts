import { useColorScheme } from 'react-native';
import { Colors, ThemeColors } from '../constants/colors';
import { useSettingsStore } from '../stores/settingsStore';

export function useTheme(): { colors: ThemeColors; isDark: boolean } {
  const systemScheme = useColorScheme();
  const theme = useSettingsStore((s) => s.theme);

  const isDark =
    theme === 'system' ? systemScheme === 'dark' : theme === 'dark';

  return {
    colors: isDark ? Colors.dark : Colors.light,
    isDark,
  };
}
