import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { GlassBackground } from './GlassBackground';
import { GlassSelection } from './GlassSelection';
import { Text } from './Text';

type SegmentedControlProps<T extends string> = {
  options: { label: string; value: T }[];
  value: T;
  onChange: (value: T) => void;
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) {
  const { colors, layout, radius } = useTheme();
  const selectedIndex = options.findIndex((option) => option.value === value);

  return (
    <View style={styles.wrap}>
      <GlassBackground variant="clear" cornerRadius={radius.full} />
      {selectedIndex >= 0 ? (
        <GlassSelection count={options.length} index={selectedIndex} inset={4} />
      ) : null}
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            aria-pressed={selected}
            onPress={() => onChange(option.value)}
            style={[styles.item, { minHeight: layout.touchTarget, borderRadius: radius.full }]}
          >
            <Text
              variant="caption"
              color={selected ? colors.textPrimary : colors.textMuted}
              style={{ fontWeight: selected ? '600' : '500' }}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    padding: 4,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
});
