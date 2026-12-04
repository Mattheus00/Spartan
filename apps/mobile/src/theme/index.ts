export * from './colors';
export * from './typography';
export * from './spacing';
export * from './radius';
export * from './motion';

import { darkColors, lightColors, type ColorTokens, type ThemeMode } from './colors';
import { typography, fontFamilies } from './typography';
import { spacing, layout } from './spacing';
import { radius } from './radius';
import { motion } from './motion';

export type AppTheme = {
  mode: 'dark' | 'light';
  colors: ColorTokens;
  typography: typeof typography;
  fonts: typeof fontFamilies;
  spacing: typeof spacing;
  layout: typeof layout;
  radius: typeof radius;
  motion: typeof motion;
};

export function createTheme(mode: 'dark' | 'light'): AppTheme {
  return {
    mode,
    colors: mode === 'dark' ? darkColors : lightColors,
    typography,
    fonts: fontFamilies,
    spacing,
    layout,
    radius,
    motion,
  };
}

export function resolveThemeMode(
  preference: ThemeMode,
  systemScheme: 'dark' | 'light' | null | undefined,
): 'dark' | 'light' {
  if (preference === 'system') {
    return systemScheme === 'light' ? 'light' : 'dark';
  }
  return preference;
}
