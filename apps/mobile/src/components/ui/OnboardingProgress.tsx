import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { Text } from './Text';

type OnboardingProgressProps = {
  step: number;
  total?: number;
};

export function OnboardingProgress({ step, total = 5 }: OnboardingProgressProps) {
  const { colors, radius } = useTheme();

  return (
    <View style={styles.wrap}>
      <Text variant="caption" color={colors.textMuted}>
        Etapa {step} de {total}
      </Text>
      <View style={styles.row}>
        {Array.from({ length: total }).map((_, index) => (
          <View
            key={index}
            style={[
              styles.bar,
              {
                backgroundColor: index < step ? colors.primary : colors.border,
                borderRadius: radius.full,
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  row: { flexDirection: 'row', gap: 6 },
  bar: { flex: 1, height: 4 },
});
