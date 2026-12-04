import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { Text } from '../ui/Text';

const DAYS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];

type StreakWeekProps = {
  activeDays: boolean[];
};

export function StreakWeek({ activeDays }: StreakWeekProps) {
  const { colors, radius, fonts } = useTheme();
  const todayIndex = (new Date().getDay() + 6) % 7;

  return (
    <View style={styles.row}>
      {DAYS.map((day, index) => {
        const active = activeDays[index];
        const isToday = index === todayIndex;
        return (
          <View key={`${day}-${index}`} style={styles.item}>
            <Text variant="caption" color={colors.textMuted}>
              {day}
            </Text>
            <View
              style={[
                styles.dot,
                {
                  borderRadius: radius.sm,
                  backgroundColor: active ? colors.primary : colors.surfaceElevated,
                  borderColor: isToday ? colors.textPrimary : colors.border,
                  borderWidth: isToday ? 1.5 : 1,
                },
              ]}
            >
              {active ? (
                <Text
                  style={{
                    fontFamily: fonts.interBold,
                    fontSize: 11,
                    color: '#0C0C0C',
                  }}
                >
                  ✓
                </Text>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  item: {
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
