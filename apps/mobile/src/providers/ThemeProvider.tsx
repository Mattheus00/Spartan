import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { createTheme, resolveThemeMode, type AppTheme, type ThemeMode } from '../theme';
import { useAppStore } from '../stores/appStore';

const ThemeContext = createContext<AppTheme>(createTheme('dark'));

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const preference = useAppStore((s) => s.themePreference) as ThemeMode;
  const theme = useMemo(() => {
    const mode = resolveThemeMode(preference, systemScheme);
    return createTheme(mode);
  }, [preference, systemScheme]);

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
