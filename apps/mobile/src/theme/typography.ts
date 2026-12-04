export const fontFamilies = {
  interRegular: 'Inter_400Regular',
  interMedium: 'Inter_500Medium',
  interSemiBold: 'Inter_600SemiBold',
  interBold: 'Inter_700Bold',
  interExtraBold: 'Inter_800ExtraBold',
  barlowSemiBold: 'BarlowCondensed_600SemiBold',
  barlowBold: 'BarlowCondensed_700Bold',
  barlowExtraBold: 'BarlowCondensed_800ExtraBold',
  barlowBlack: 'BarlowCondensed_900Black',
  barlowBlackItalic: 'BarlowCondensed_900Black_Italic',
} as const;

export const typography = {
  display: {
    fontSize: 48,
    lineHeight: 56,
    fontFamily: fontFamilies.barlowExtraBold,
    letterSpacing: 0.5,
  },
  hero: {
    fontSize: 40,
    lineHeight: 48,
    fontFamily: fontFamilies.barlowBold,
    letterSpacing: 0.4,
  },
  heading1: {
    fontSize: 30,
    lineHeight: 36,
    fontFamily: fontFamilies.interBold,
  },
  heading2: {
    fontSize: 24,
    lineHeight: 30,
    fontFamily: fontFamilies.interBold,
  },
  heading3: {
    fontSize: 18,
    lineHeight: 24,
    fontFamily: fontFamilies.interSemiBold,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontFamily: fontFamilies.interRegular,
  },
  bodySmall: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: fontFamilies.interRegular,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: fontFamilies.interMedium,
  },
  metric: {
    fontSize: 36,
    lineHeight: 44,
    fontFamily: fontFamilies.barlowBold,
    letterSpacing: 0.3,
  },
  button: {
    fontSize: 16,
    lineHeight: 20,
    fontFamily: fontFamilies.interSemiBold,
  },
  label: {
    fontSize: 13,
    lineHeight: 16,
    fontFamily: fontFamilies.interMedium,
    letterSpacing: 0.2,
  },
  sportTitle: {
    fontSize: 32,
    lineHeight: 40,
    fontFamily: fontFamilies.barlowExtraBold,
    letterSpacing: 1,
    textTransform: 'uppercase' as const,
  },
} as const;

export type TypographyVariant = keyof typeof typography;

/** Barlow Condensed corta em lineHeights apertados, especialmente com uppercase. */
export function barlowLineHeight(fontSize: number) {
  return Math.ceil(fontSize * 1.22);
}
