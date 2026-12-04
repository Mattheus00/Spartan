import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { Text } from './Text';

type BadgeProps = {
  label: string;
  tone?: 'neutral' | 'primary' | 'success' | 'warning' | 'gold';
};

export function Badge({ label, tone = 'neutral' }: BadgeProps) {
  const { colors, radius } = useTheme();

  const map = {
    neutral: { bg: colors.surfaceElevated, text: colors.textSecondary },
    primary: { bg: 'rgba(255,100,28,0.16)', text: colors.primary },
    success: { bg: 'rgba(185,250,115,0.12)', text: colors.success },
    warning: { bg: 'rgba(243,182,91,0.14)', text: colors.warning },
    gold: { bg: 'rgba(231,195,97,0.16)', text: colors.gold },
  }[tone];

  return (
    <View style={[styles.badge, { backgroundColor: map.bg, borderRadius: radius.sm }]}>
      <Text variant="caption" color={map.text}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
});
