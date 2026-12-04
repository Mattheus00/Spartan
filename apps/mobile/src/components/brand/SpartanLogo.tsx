import { Image } from 'expo-image';
import React from 'react';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';

const symbol = require('../../../assets/brand/spartan-symbol.png');
const wordmark = require('../../../assets/brand/spartan-wordmark.png');
const symbolAspectRatio = 279 / 406;
const wordmarkAspectRatio = 475 / 92;

type SpartanLogoProps = {
  size?: number;
  variant?: 'symbol' | 'horizontal' | 'vertical' | 'wordmark';
  color?: string;
  showSlogan?: boolean;
  style?: ViewStyle;
};

export function SpartanLogo({
  size = 72,
  variant = 'vertical',
  color,
  showSlogan = false,
  style,
}: SpartanLogoProps) {
  const { colors, fonts, mode } = useTheme();
  const horizontal = variant === 'horizontal';
  const onLightBackground = mode === 'light' && color == null;
  const wordWidth =
    size * (horizontal ? 1.94 : variant === 'wordmark' ? 1.5 : 1.17);
  const symbolHeight = onLightBackground ? size * 0.76 : size;

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={
        variant === 'symbol' ? 'Símbolo Spartan' : 'Logotipo Spartan'
      }
      style={[styles.logo, horizontal && styles.horizontalLogo, style]}
    >
      <View
        style={[
          styles.brand,
          horizontal && { flexDirection: 'row', gap: size * 0.18 },
        ]}
      >
        {variant !== 'wordmark' ? (
          <View
            style={
              onLightBackground && [
                styles.symbolTile,
                { width: size, height: size, borderRadius: size * 0.22 },
              ]
            }
          >
            <Image
              source={symbol}
              contentFit="contain"
              style={{
                width: symbolHeight * symbolAspectRatio,
                height: symbolHeight,
              }}
            />
          </View>
        ) : null}
        {variant !== 'symbol' ? (
          <Image
            source={wordmark}
            contentFit="contain"
            tintColor={
              color ?? (onLightBackground ? colors.textPrimary : undefined)
            }
            style={{
              width: wordWidth,
              height: wordWidth / wordmarkAspectRatio,
              marginTop: variant === 'vertical' ? size * 0.04 : 0,
            }}
          />
        ) : null}
      </View>
      {showSlogan && variant !== 'wordmark' && variant !== 'symbol' ? (
        <Text
          style={[
            styles.slogan,
            {
              color: colors.primary,
              fontFamily: fonts.interMedium,
              fontSize: Math.max(10, size * 0.12),
            },
          ]}
        >
          BUILT BY DISCIPLINE
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  logo: { alignItems: 'center' },
  horizontalLogo: { alignItems: 'flex-start' },
  brand: { alignItems: 'center' },
  symbolTile: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0C0A09',
  },
  slogan: { marginTop: 12, letterSpacing: 3.5 },
});
