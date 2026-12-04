import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { Screen } from '../../src/components/ui/Screen';
import { SegmentedControl } from '../../src/components/ui/SegmentedControl';
import { Text } from '../../src/components/ui/Text';
import { TextInput } from '../../src/components/ui/TextInput';
import { ACTIVITY_META } from '../../src/constants/activity';
import { CURRENT_USER_ID } from '../../src/services/mocks/fixtures';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useAppStore } from '../../src/stores/appStore';
import type { ActivityType } from '../../src/types/models';
import {
  filterActivities,
  SOURCE_LABELS,
  STATUS_LABELS,
  summarizeActivities,
  type ActivityPeriod,
} from '../../src/utils/activities';
import { formatDistance, formatDuration } from '../../src/utils/scoring';

type SportFilter = ActivityType | 'ALL';

export default function ActivitiesHistoryScreen() {
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const activities = useAppStore((s) => s.activities);
  const [period, setPeriod] = useState<ActivityPeriod>('month');
  const [sport, setSport] = useState<SportFilter>('ALL');
  const [query, setQuery] = useState('');

  const mine = useMemo(
    () =>
      filterActivities(activities, {
        userId: CURRENT_USER_ID,
        type: sport,
        period,
        query,
      }),
    [activities, period, query, sport],
  );

  const summary = useMemo(() => summarizeActivities(mine), [mine]);

  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']}>
      <Pressable onPress={() => router.back()} hitSlop={10}>
        <Text variant="bodySmall" color={colors.textSecondary}>
          Voltar
        </Text>
      </Pressable>

      <Animated.View entering={FadeInDown.duration(320)}>
        <Text
          style={{
            fontFamily: fonts.barlowExtraBold,
            fontSize: 34,
            textTransform: 'uppercase',
            marginTop: 16,
          }}
        >
          Histórico
        </Text>
        <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 6 }}>
          Seus treinos registrados no Spartan
        </Text>
      </Animated.View>

      <View style={{ marginTop: 18 }}>
        <TextInput
          label="Buscar"
          value={query}
          onChangeText={setQuery}
          placeholder="Descrição, esporte ou origem"
        />
      </View>

      <View style={{ marginTop: 14 }}>
        <SegmentedControl
          value={period}
          onChange={setPeriod}
          options={[
            { label: 'Semana', value: 'week' },
            { label: 'Mês', value: 'month' },
            { label: 'Tudo', value: 'all' },
          ]}
        />
      </View>

      <View style={{ marginTop: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {(['ALL', 'STRENGTH', 'RUNNING', 'CYCLING', 'WALKING', 'FUNCTIONAL'] as SportFilter[]).map(
          (item) => {
            const selected = sport === item;
            return (
              <Pressable
                key={item}
                onPress={() => setSport(item)}
                style={[
                  styles.chip,
                  {
                    borderColor: selected ? colors.primary : colors.border,
                    backgroundColor: selected
                      ? 'rgba(255,100,28,0.14)'
                      : colors.surface,
                    borderRadius: radius.md,
                  },
                ]}
              >
                <Text variant="caption" color={selected ? colors.primary : colors.textMuted}>
                  {item === 'ALL' ? 'Todos' : ACTIVITY_META[item].shortLabel}
                </Text>
              </Pressable>
            );
          },
        )}
      </View>

      <View style={[styles.summaryRow, { marginTop: 18 }]}>
        <SummaryCard label="Treinos" value={`${summary.count}`} />
        <SummaryCard label="Minutos" value={`${summary.minutes}`} />
        <SummaryCard label="Pontos" value={`${summary.points}`} />
      </View>

      <View style={{ marginTop: 18, gap: 10 }}>
        {mine.length === 0 ? (
          <EmptyState
            title="Nenhuma atividade"
            description="Registre um treino para começar seu histórico."
            actionLabel="Treinar"
            onAction={() => router.push('/(tabs)/train' as never)}
          />
        ) : (
          mine.map((activity, index) => (
            <Animated.View
              key={activity.id}
              entering={FadeInDown.delay(40 + index * 30).duration(280)}
            >
              <Pressable
                onPress={() => router.push(`/activity/${activity.id}` as never)}
                style={[
                  styles.card,
                  {
                    borderColor: colors.border,
                    backgroundColor: colors.surface,
                    borderRadius: radius.lg,
                  },
                ]}
              >
                <View style={styles.rowBetween}>
                  <Text variant="heading3" style={{ fontSize: 16 }}>
                    {ACTIVITY_META[activity.type].label}
                  </Text>
                  <Text variant="caption" color={colors.primary}>
                    +{activity.pointsAwarded ?? 0} pts
                  </Text>
                </View>
                <Text variant="bodySmall" color={colors.textSecondary}>
                  {activity.description || 'Sem descrição'}
                </Text>
                <Text variant="caption" color={colors.textMuted}>
                  {formatDuration(activity.durationSeconds)}
                  {formatDistance(activity.distanceMeters)
                    ? ` · ${formatDistance(activity.distanceMeters)}`
                    : ''}
                  {' · '}
                  {SOURCE_LABELS[activity.source]} · {STATUS_LABELS[activity.status]}
                </Text>
              </Pressable>
            </Animated.View>
          ))
        )}
      </View>
    </Screen>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  const { colors, fonts, radius } = useTheme();
  return (
    <View
      style={[
        styles.summaryCard,
        {
          borderColor: colors.border,
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
        },
      ]}
    >
      <Text style={{ fontFamily: fonts.barlowBold, fontSize: 22 }}>{value}</Text>
      <Text variant="caption" color={colors.textMuted}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 8,
  },
  summaryCard: {
    flex: 1,
    borderWidth: 1,
    padding: 12,
    gap: 2,
  },
  card: {
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
