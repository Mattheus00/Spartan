import React, { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Rect } from 'react-native-svg';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { StreakWeek } from '../../src/components/sports/StreakWeek';
import { ACTIVITY_META } from '../../src/constants/activity';
import { CURRENT_USER_ID } from '../../src/services/mocks/fixtures';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useAppStore } from '../../src/stores/appStore';
import { useAuthStore } from '../../src/stores/authStore';
import { filterActivities, summarizeActivities } from '../../src/utils/activities';
import type { ActivityType } from '../../src/types/models';

export default function StatsScreen() {
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const user = useAuthStore((s) => s.user);
  const activities = useAppStore((s) => s.activities);
  const stats = useAppStore((s) => s.stats);

  const mine = useMemo(
    () => filterActivities(activities, { userId: CURRENT_USER_ID, period: 'all' }),
    [activities],
  );
  const month = useMemo(
    () => filterActivities(activities, { userId: CURRENT_USER_ID, period: 'month' }),
    [activities],
  );
  const week = useMemo(
    () => filterActivities(activities, { userId: CURRENT_USER_ID, period: 'week' }),
    [activities],
  );

  const monthSummary = summarizeActivities(month);
  const weekSummary = summarizeActivities(week);

  const bySport = useMemo(() => {
    const map = new Map<ActivityType, number>();
    for (const activity of mine) {
      map.set(activity.type, (map.get(activity.type) ?? 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [mine]);

  const weekBars = useMemo(() => {
    const buckets = [0, 0, 0, 0, 0, 0, 0];
    for (const activity of week) {
      const day = (new Date(activity.startedAt).getDay() + 6) % 7;
      buckets[day] += Math.round(activity.durationSeconds / 60);
    }
    return buckets;
  }, [week]);

  const maxBar = Math.max(...weekBars, 1);

  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']}>
      <Pressable onPress={() => router.back()} hitSlop={10}>
        <Text variant="bodySmall" color={colors.textSecondary}>
          Voltar
        </Text>
      </Pressable>
      <Text
        style={{
          fontFamily: fonts.barlowExtraBold,
          fontSize: 34,
          textTransform: 'uppercase',
          marginTop: 16,
        }}
      >
        Estatísticas
      </Text>
      <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 6 }}>
        Sequência atual: {user?.streak ?? 0} dias · Recorde: {user?.longestStreak ?? 0}
      </Text>

      <View style={[styles.row, { marginTop: 18 }]}>
        <StatBox label="Semana" value={`${weekSummary.count} treinos`} sub={`${weekSummary.minutes} min`} />
        <StatBox label="Mês" value={`${monthSummary.count} treinos`} sub={`${monthSummary.points} pts`} />
      </View>

      <Text variant="heading3" style={{ marginTop: 24, marginBottom: 12 }}>
        Minutos na semana
      </Text>
      <View
        style={[
          styles.chartCard,
          {
            borderColor: colors.border,
            backgroundColor: colors.surface,
            borderRadius: radius.xl,
          },
        ]}
      >
        <Svg width="100%" height={140} viewBox="0 0 280 140">
          {weekBars.map((value, index) => {
            const height = (value / maxBar) * 100;
            const x = 16 + index * 38;
            return (
              <Rect
                key={`bar-${index}`}
                x={x}
                y={120 - height}
                width={24}
                height={Math.max(height, 4)}
                rx={6}
                fill={value > 0 ? colors.primary : colors.border}
              />
            );
          })}
        </Svg>
        <View style={styles.days}>
          {['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((day, index) => (
            <Text key={`${day}-${index}`} variant="caption" color={colors.textMuted} style={{ width: 24, textAlign: 'center' }}>
              {day}
            </Text>
          ))}
        </View>
      </View>

      <Text variant="heading3" style={{ marginTop: 24, marginBottom: 12 }}>
        Constância
      </Text>
      <View
        style={[
          styles.chartCard,
          {
            borderColor: colors.border,
            backgroundColor: colors.surface,
            borderRadius: radius.xl,
          },
        ]}
      >
        <StreakWeek activeDays={stats.activeDaysThisWeek} />
      </View>

      <Text variant="heading3" style={{ marginTop: 24, marginBottom: 12 }}>
        Distribuição por esporte
      </Text>
      <View style={{ gap: 8 }}>
        {bySport.length === 0 ? (
          <Text variant="bodySmall" color={colors.textMuted}>
            Sem treinos ainda.
          </Text>
        ) : (
          bySport.map(([type, count]) => (
            <View
              key={type}
              style={[
                styles.sportRow,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.surface,
                  borderRadius: radius.lg,
                },
              ]}
            >
              <Text variant="bodySmall">{ACTIVITY_META[type].label}</Text>
              <Text variant="caption" color={colors.primary}>
                {count}
              </Text>
            </View>
          ))
        )}
      </View>
    </Screen>
  );
}

function StatBox({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub: string;
}) {
  const { colors, fonts, radius } = useTheme();
  return (
    <View
      style={[
        styles.statBox,
        {
          borderColor: colors.border,
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
        },
      ]}
    >
      <Text variant="caption" color={colors.textMuted}>
        {label}
      </Text>
      <Text style={{ fontFamily: fonts.barlowBold, fontSize: 20, marginTop: 4 }}>
        {value}
      </Text>
      <Text variant="caption" color={colors.textSecondary}>
        {sub}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  statBox: {
    flex: 1,
    borderWidth: 1,
    padding: 14,
  },
  chartCard: {
    borderWidth: 1,
    padding: 14,
  },
  days: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: 4,
  },
  sportRow: {
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
