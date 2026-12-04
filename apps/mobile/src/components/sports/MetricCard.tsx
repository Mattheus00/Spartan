import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { GlassBackground } from '../ui/GlassBackground';
import { Text } from '../ui/Text';

type MetricCardProps = {
  label: string;
  value: string;
  icon?: React.ReactNode;
  compact?: boolean;
};

export function MetricCard({ label, value, icon, compact = false }: MetricCardProps) {
  const { colors, radius, spacing } = useTheme();

  return (
    <View
      style={[
        styles.card,
        { padding: spacing.base },
        compact && styles.compact,
      ]}
    >
      <GlassBackground cornerRadius={radius.lg} />
      <View style={styles.top}>
        {icon}
        <Text variant="caption" color={colors.textMuted} style={styles.label}>
          {label}
        </Text>
      </View>
      <Text variant="metric" style={{ fontSize: 28, lineHeight: 32 }}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    gap: 10,
    minHeight: 96,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    flexShrink: 1,
  },
  compact: {
    flex: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
    paddingVertical: 8,
  },
});
