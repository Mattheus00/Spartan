import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LeaderboardPodium } from '../../src/components/sports/LeaderboardPodium';
import { LeaderboardRow } from '../../src/components/sports/LeaderboardRow';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { Screen } from '../../src/components/ui/Screen';
import { SegmentedControl } from '../../src/components/ui/SegmentedControl';
import { Text } from '../../src/components/ui/Text';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useAppStore } from '../../src/stores/appStore';
import { useAuthStore } from '../../src/stores/authStore';
import { buildWorkoutLeaderboard, getRankingWeek, sortLeaderboard } from '../../src/utils/ranking';

type Period = 'challenge' | 'week' | 'all';

const dateFormat = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' });

export default function RankingScreen() {
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const challengeLeaderboard = useAppStore((s) => s.leaderboard);
  const posts = useAppStore((s) => s.posts);
  const blockedUserIds = useAppStore((s) => s.blockedUserIds);
  const user = useAuthStore((s) => s.user);
  const [period, setPeriod] = useState<Period>('challenge');
  const week = getRankingWeek(new Date());
  const leaderboard = useMemo(() => {
    const visiblePosts = posts.filter((post) => !blockedUserIds.includes(post.userId));
    const raw =
      period === 'challenge'
        ? challengeLeaderboard.filter((entry) => !blockedUserIds.includes(entry.userId))
        : buildWorkoutLeaderboard(
            visiblePosts,
            user ?? undefined,
            period === 'week' ? week : undefined,
          );
    return period === 'challenge' ? sortLeaderboard(raw) : raw;
  }, [blockedUserIds, challengeLeaderboard, period, posts, user, week]);

  const currentUser = leaderboard.find((entry) => entry.isCurrentUser);
  const list = leaderboard.filter((entry) => entry.position > 3);
  const sunday = new Date(week.end);
  sunday.setDate(sunday.getDate() - 1);
  const periodLabel = {
    challenge: 'Projeto 30 dias · Pontuação do desafio',
    week: `Treinos do feed de ${dateFormat.format(week.start)} a ${dateFormat.format(sunday)}`,
    all: 'Todos os treinos registrados no feed',
  }[period];

  return (
    <Screen scroll>
      <Animated.View entering={FadeInDown.duration(350)}>
        <Text variant="caption" color={colors.primary} style={{ letterSpacing: 2 }}>
          COMPETIÇÃO
        </Text>
        <Text
          style={{
            fontFamily: fonts.barlowExtraBold,
            fontSize: 40,
            lineHeight: 42,
            textTransform: 'uppercase',
            marginTop: 4,
          }}
        >
          Ranking
        </Text>
        <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 8 }}>
          {periodLabel}
        </Text>
      </Animated.View>

      <View style={{ marginTop: 18, marginBottom: 22 }}>
        <SegmentedControl
          value={period}
          onChange={setPeriod}
          options={[
            { label: 'Desafio', value: 'challenge' },
            { label: 'Semana', value: 'week' },
            { label: 'Histórico', value: 'all' },
          ]}
        />
      </View>

      {leaderboard.length ? (
        <Animated.View entering={FadeInDown.delay(80).duration(400)}>
          <LeaderboardPodium entries={leaderboard} />
        </Animated.View>
      ) : (
        <EmptyState
          title="Nenhum treino neste recorte"
          description="Os treinos com pontuação aparecem aqui após o registro."
        />
      )}

      <View style={{ marginTop: 28, gap: 10 }}>
        {list.map((entry, index) => (
          <Animated.View
            key={entry.userId}
            entering={FadeInDown.delay(120 + index * 40).duration(320)}
          >
            <LeaderboardRow
              entry={entry}
              onPress={() => router.push(`/user/${entry.userId}` as never)}
            />
          </Animated.View>
        ))}
      </View>

      {currentUser ? (
        <View
          style={[
            styles.stickyUser,
            {
              marginTop: 20,
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.primary,
              borderRadius: radius.lg,
            },
          ]}
        >
          <Text variant="caption" color={colors.textMuted}>
            Sua posição
          </Text>
          <Text
            style={{
              fontFamily: fonts.barlowBold,
              fontSize: 24,
              color: colors.primary,
            }}
          >
            {currentUser.position}º · {currentUser.points.toLocaleString('pt-BR')} pts
          </Text>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stickyUser: {
    borderWidth: 1,
    padding: 16,
    gap: 4,
  },
});
