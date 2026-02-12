/**
 * Theme Hook
 * Provides theme colors based on color scheme
 */

import { useColorScheme } from 'react-native';
import { Colors } from '../constants';
import { useSettingsStore } from '../store/settingsStore';

export function useTheme() {
    const systemScheme = useColorScheme();
    const { theme } = useSettingsStore();

    let isDark = systemScheme === 'dark';

    if (theme === 'light') isDark = false;
    else if (theme === 'dark') isDark = true;

    // If 'system', use systemScheme (already set above)

    return {
        colors: isDark ? Colors.dark : Colors.light,
        isDark,
    };
}
