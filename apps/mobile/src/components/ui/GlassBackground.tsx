import React from 'react';
import {
  GlassView,
  isGlassEffectAPIAvailable,
  isLiquidGlassAvailable,
} from 'expo-glass-effect';
import { LinearGradient } from 'expo-linear-gradient';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';

const materials = {
  dark: {
    surface: {
      fill: 'rgba(28, 25, 24, 0.88)',
      shine: [
        'rgba(255, 240, 226, 0.13)',
        'rgba(255, 217, 192, 0.025)',
        'rgba(255, 100, 28, 0.06)',
      ],
      edge: 'rgba(255, 233, 217, 0.16)',
      rim: 'rgba(255, 244, 233, 0.34)',
    },
    clear: {
      fill: 'rgba(19, 17, 16, 0.44)',
      shine: [
        'rgba(255, 245, 235, 0.13)',
        'rgba(255, 239, 227, 0.045)',
        'rgba(255, 100, 28, 0.045)',
      ],
      edge: 'rgba(255, 233, 217, 0.18)',
      rim: 'rgba(255, 244, 233, 0.31)',
    },
    lens: {
      fill: 'rgba(255, 100, 28, 0.12)',
      shine: [
        'rgba(255, 190, 154, 0.26)',
        'rgba(255, 180, 136, 0.07)',
        'rgba(255, 100, 28, 0.11)',
      ],
      edge: 'rgba(255, 141, 85, 0.40)',
      rim: 'rgba(255, 208, 180, 0.61)',
    },
    accent: {
      fill: '#FF641C',
      shine: [
        'rgba(255, 245, 235, 0.55)',
        'rgba(255, 212, 183, 0.15)',
        'rgba(149, 46, 4, 0.10)',
      ],
      edge: 'rgba(255, 178, 133, 0.80)',
      rim: '#FFDDC6',
    },
    dock: {
      fill:
        Platform.OS === 'web'
          ? 'rgba(20, 17, 16, 0.79)'
          : 'rgba(20, 17, 16, 0.94)',
      shine: [
        'rgba(255, 238, 221, 0.18)',
        'rgba(255, 234, 214, 0.03)',
        'rgba(255, 100, 28, 0.07)',
      ],
      edge: 'rgba(255, 230, 210, 0.23)',
      rim: 'rgba(255, 246, 235, 0.52)',
    },
  },
  light: {
    surface: {
      fill: 'rgba(255, 251, 246, 0.85)',
      shine: [
        'rgba(255, 255, 255, 0.95)',
        'rgba(255, 255, 255, 0.16)',
        'rgba(184, 80, 27, 0.09)',
      ],
      edge: 'rgba(111, 74, 53, 0.19)',
      rim: 'rgba(255, 255, 255, 0.98)',
    },
    clear: {
      fill: 'rgba(249, 243, 237, 0.56)',
      shine: [
        'rgba(255, 255, 255, 0.90)',
        'rgba(255, 255, 255, 0.12)',
        'rgba(164, 94, 57, 0.08)',
      ],
      edge: 'rgba(105, 76, 59, 0.22)',
      rim: 'rgba(255, 255, 255, 0.95)',
    },
    lens: {
      fill: 'rgba(233, 105, 35, 0.16)',
      shine: [
        'rgba(255, 255, 255, 0.86)',
        'rgba(255, 233, 212, 0.19)',
        'rgba(218, 80, 9, 0.15)',
      ],
      edge: 'rgba(185, 66, 11, 0.32)',
      rim: 'rgba(255, 255, 255, 0.95)',
    },
    accent: {
      fill: '#F46A2B',
      shine: [
        'rgba(255, 248, 238, 0.65)',
        'rgba(255, 219, 194, 0.17)',
        'rgba(179, 54, 6, 0.08)',
      ],
      edge: 'rgba(183, 65, 9, 0.48)',
      rim: '#FFF0E3',
    },
    dock: {
      fill:
        Platform.OS === 'web'
          ? 'rgba(255, 248, 242, 0.82)'
          : 'rgba(255, 248, 242, 0.95)',
      shine: [
        'rgba(255, 255, 255, 0.95)',
        'rgba(255, 255, 255, 0.16)',
        'rgba(168, 78, 31, 0.09)',
      ],
      edge: 'rgba(114, 76, 56, 0.22)',
      rim: '#FFFFFF',
    },
  },
} as const;

const webBlur = { backdropFilter: 'blur(18px) saturate(140%)' } as ViewStyle;

type GlassBackgroundProps = {
  variant?: keyof typeof materials.dark;
  cornerRadius: ViewStyle['borderRadius'];
  inset?: number;
};

export function GlassBackground({
  variant = 'surface',
  cornerRadius,
  inset = 0,
}: GlassBackgroundProps) {
  const { mode } = useTheme();
  const material = materials[mode][variant];
  const frame = {
    top: inset,
    right: inset,
    bottom: inset,
    left: inset,
    borderRadius: cornerRadius,
  };

  if (
    variant === 'dock' &&
    isGlassEffectAPIAvailable() &&
    isLiquidGlassAvailable()
  ) {
    return (
      <GlassView
        pointerEvents="none"
        colorScheme={mode}
        glassEffectStyle="regular"
        style={[styles.layer, frame]}
      />
    );
  }

  return (
    <View
      pointerEvents="none"
      style={[
        styles.layer,
        styles.material,
        frame,
        { backgroundColor: material.fill },
        variant === 'dock' && Platform.OS === 'web' && webBlur,
      ]}
    >
      <LinearGradient
        colors={material.shine}
        locations={[0, 0.44, 1]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.85, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View
        style={[
          StyleSheet.absoluteFill,
          styles.rim,
          {
            borderRadius: cornerRadius,
            borderColor: material.edge,
            borderTopColor: material.rim,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { position: 'absolute' },
  material: { overflow: 'hidden' },
  rim: { borderWidth: 1 },
});
