import React from 'react';
import {
  Platform,
  StyleSheet,
  Text as RNText,
  type TextProps as RNTextProps,
  type TextStyle,
} from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { barlowLineHeight, type TypographyVariant } from '../../theme/typography';

type AppTextProps = RNTextProps & {
  variant?: TypographyVariant;
  color?: string;
  weight?: never;
  align?: TextStyle['textAlign'];
};

function isBarlowFamily(fontFamily?: string) {
  return typeof fontFamily === 'string' && fontFamily.includes('Barlow');
}

export function Text({
  variant = 'body',
  color,
  style,
  align,
  ...rest
}: AppTextProps) {
  const theme = useTheme();
  const base = theme.typography[variant];
  const flat = StyleSheet.flatten(style) as TextStyle | undefined;
  const fontFamily = (flat?.fontFamily as string | undefined) ?? base.fontFamily;
  const fontSize = (flat?.fontSize as number | undefined) ?? base.fontSize;
  const barlow = isBarlowFamily(fontFamily);
  const minLineHeight = barlow ? barlowLineHeight(fontSize) : undefined;
  const styleLineHeight = flat?.lineHeight as number | undefined;
  const needsLineHeightBoost =
    barlow && (styleLineHeight == null || styleLineHeight < minLineHeight!);

  return (
    <RNText
      {...rest}
      style={[
        base,
        {
          color: color ?? theme.colors.textPrimary,
          textAlign: align,
          ...(Platform.OS === 'android' ? { includeFontPadding: true } : null),
        },
        style,
        needsLineHeightBoost ? { lineHeight: minLineHeight } : null,
        barlow ? { paddingTop: 1 } : null,
      ]}
    />
  );
}
