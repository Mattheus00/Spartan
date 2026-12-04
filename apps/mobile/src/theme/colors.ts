export const darkColors = {
  primary: '#FF641C',
  primaryPressed: '#E8520B',
  primaryLight: '#FF8A52',

  background: '#0C0C0C',
  surface: '#191919',
  surfaceElevated: '#222222',
  surfaceSecondary: '#141414',

  textPrimary: '#F4F3EF',
  textSecondary: '#B4B4B4',
  textMuted: '#929292',

  border: '#2C2C2C',
  borderStrong: '#3D3D3D',

  success: '#B9FA73',
  warning: '#F3B65B',
  error: '#EF5350',
  info: '#79A9FF',

  gold: '#E7C361',
  silver: '#C4C8CE',
  bronze: '#B87D52',

  overlay: 'rgba(0, 0, 0, 0.65)',
  transparent: 'transparent',
} as const;

export const lightColors = {
  primary: '#D94C0B',
  primaryPressed: '#B83C06',
  primaryLight: '#FFE7DA',

  background: '#F5F5F3',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceSecondary: '#EEEEEC',

  textPrimary: '#101010',
  textSecondary: '#505050',
  textMuted: '#666666',

  border: '#E1E1DF',
  borderStrong: '#C9C9C7',

  success: '#267A34',
  warning: '#A66B12',
  error: '#C62828',
  info: '#2865C7',

  gold: '#A77813',
  silver: '#737D89',
  bronze: '#9A6038',

  overlay: 'rgba(0, 0, 0, 0.45)',
  transparent: 'transparent',
} as const;

export type ColorTokens = {
  [K in keyof typeof darkColors]: string;
};
export type ThemeMode = 'dark' | 'light' | 'system';
