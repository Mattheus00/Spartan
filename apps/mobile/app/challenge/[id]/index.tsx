import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Share2, Users } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LeaderboardRow } from '../../../src/components/sports/LeaderboardRow';
import { AvatarGroup } from '../../../src/components/ui/Avatar';
import { Badge } from '../../../src/components/ui/Badge';
import { Button } from '../../../src/components/ui/Button';
import { ProgressBar } from '../../../src/components/ui/ProgressBar';
import { Screen } from '../../../src/components/ui/Screen';
import { SegmentedControl } from '../../../src/components/ui/SegmentedControl';
import { Text } from '../../../src/components/ui/Text';
import { useTheme } from '../../../src/providers/ThemeProvider';
import { useAppStore } from '../../../src/stores/appStore';
import { formatChallengeProgress } from '../../../src/utils/challengeGoals';

type DetailTab = 'overview' | 'ranking' | 'activity' | 'members';

export default function ChallengeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors, fonts, radius, spacing } = useTheme();
  const challenges = useAppStore((s) => s.challenges);
  const leaderboard = useAppStore((s) => s.leaderboard);
  const posts = useAppStore((s) => s.posts);
  const joinedChallengeIds = useAppStore((s) => s.joinedChallengeIds);
  const leaveChallenge = useAppStore((s) => s.leaveChallenge);
  const joinChallenge = useAppStore((s) => s.joinChallenge);
  const [tab, setTab] = useState<DetailTab>('overview');

  const challenge = useMemo(
    () => challenges.find((item) => item.id === id) ?? challenges[0],
    [challenges, id],
  );

  if (!challenge) {
    return (
      <Screen>
        <Text>Desafio não encontrado.</Text>
        <Button label="Voltar" onPress={() => router.back()} />
      </Screen>
    );
  }

  const progress =
    challenge.goalValue > 0
      ? Math.min(1, (challenge.currentUserProgress ?? 0) / challenge.goalValue)
      : 0;

  return (
    <Screen scroll padded={false}>
      <View style={styles.hero}>
        <Image
          source={{ uri: challenge.coverUrl }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
        />
        <LinearGradient
          colors={['rgba(12,12,12,0.2)', 'rgba(12,12,12,0.92)']}
          style={StyleSheet.absoluteFill}
        />
        <View style={[styles.heroContent, { paddingHorizontal: spacing.lg }]}>
          <Pressable accessibilityRole="button" onPress={() => router.back()} hitSlop={10}>
            <Text variant="bodySmall" color="#F4F3EF">
              ← Voltar
            </Text>
          </Pressable>
          <Badge label={challenge.isOfficial ? 'Oficial' : 'Grupo'} tone="primary" />
          <Text
            style={{
              fontFamily: fonts.barlowExtraBold,
              fontSize: 40,
              lineHeight: 42,
              color: '#F4F3EF',
              textTransform: 'uppercase',
            }}
          >
            {challenge.name}
          </Text>
          <Text variant="bodySmall" color="#B4B4B4">
            {challenge.modalityLabel} · {challenge.daysRemaining} dias restantes
          </Text>
        </View>
      </View>

      <View style={{ paddingHorizontal: spacing.lg, paddingTop: 18, gap: 16 }}>
        <SegmentedControl
          value={tab}
          onChange={setTab}
          options={[
            { label: 'Visão geral', value: 'overview' },
            { label: 'Ranking', value: 'ranking' },
            { label: 'Atividades', value: 'activity' },
            { label: 'Membros', value: 'members' },
          ]}
        />

        {tab === 'overview' ? (
          <Animated.View entering={FadeInDown.duration(300)} style={{ gap: 14 }}>
            <Text variant="body" color={colors.textSecondary}>
              {challenge.description}
            </Text>
            <View
              style={[
                styles.card,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: radius.xl,
                },
              ]}
            >
              <View style={styles.rowBetween}>
                <Text variant="heading3">Seu progresso</Text>
                <Text variant="caption" color={colors.primary}>
                  {challenge.currentUserPosition}º lugar
                </Text>
              </View>
              <Text variant="bodySmall" color={colors.textMuted}>
                {formatChallengeProgress(challenge)}
              </Text>
              <ProgressBar progress={progress} />
              <View style={[styles.rowBetween, { marginTop: 8 }]}>
                <AvatarGroup uris={challenge.participantAvatars} />
                <Text variant="caption" color={colors.textMuted}>
                  {challenge.participantCount} {challenge.participantCount === 1 ? 'atleta' : 'atletas'}
                </Text>
              </View>
            </View>

            <View style={{ gap: 10 }}>
              <Button
                label="Registrar treino"
                onPress={() => router.push('/(tabs)/train' as never)}
              />
              <Button
                label="Convidar amigos"
                variant="secondary"
                leftIcon={<Share2 size={16} color={colors.textPrimary} />}
                onPress={() =>
                  router.push(`/challenge/${challenge.id}/invite` as never)
                }
              />
              <Button
                label="Participantes"
                variant="ghost"
                leftIcon={<Users size={16} color={colors.textPrimary} />}
                onPress={() => router.push('/friends' as never)}
              />
              {joinedChallengeIds.includes(challenge.id) ? (
                <Button
                  label="Sair do desafio"
                  variant="danger"
                  onPress={() => leaveChallenge(challenge.id)}
                />
              ) : (
                <Button
                  label="Participar"
                  variant="secondary"
                  onPress={() => joinChallenge(challenge.id)}
                />
              )}
              {challenge.status === 'FINISHED' ? (
                <Button
                  label="Ver resultados"
                  variant="ghost"
                  leftIcon={<Users size={16} color={colors.textPrimary} />}
                  onPress={() =>
                    router.push(`/challenge/${challenge.id}/results` as never)
                  }
                />
              ) : null}
            </View>
          </Animated.View>
        ) : null}

        {tab === 'ranking' ? (
          <View style={{ gap: 10 }}>
            {leaderboard.map((entry) => (
              <LeaderboardRow
                key={entry.userId}
                entry={entry}
                onPress={() => router.push(`/user/${entry.userId}` as never)}
              />
            ))}
          </View>
        ) : null}

        {tab === 'activity' ? (
          <View style={{ gap: 10 }}>
            {posts
              .filter((p) => p.challengeName === challenge.name || challenge.id === 'challenge-30')
              .slice(0, 6)
              .map((post) => (
                <View
                  key={post.id}
                  style={[
                    styles.card,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      borderRadius: radius.lg,
                    },
                  ]}
                >
                  <Text variant="heading3" style={{ fontSize: 15 }}>
                    {post.displayName}
                  </Text>
                  <Text variant="bodySmall" color={colors.textSecondary}>
                    {post.title} · +{post.pointsAwarded ?? 0} pts
                  </Text>
                </View>
              ))}
          </View>
        ) : null}

        {tab === 'members' ? (
          <View style={{ gap: 10 }}>
            {leaderboard.map((entry) => (
              <View
                key={entry.userId}
                style={[
                  styles.member,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    borderRadius: radius.lg,
                  },
                ]}
              >
                <Users size={16} color={colors.textMuted} />
                <Text variant="bodySmall" style={{ flex: 1 }}>
                  {entry.isCurrentUser ? 'Você' : entry.displayName}
                </Text>
                <Text variant="caption" color={colors.primary}>
                  {entry.points} pts
                </Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    height: 280,
    justifyContent: 'flex-end',
  },
  heroContent: {
    gap: 8,
    paddingBottom: 20,
  },
  card: {
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  member: {
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
});
