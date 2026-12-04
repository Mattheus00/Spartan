import React, { useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Bell, Flame, Target, Zap } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SpartanLogo } from '../../src/components/brand/SpartanLogo';
import { AvatarGroup } from '../../src/components/ui/Avatar';
import { Button } from '../../src/components/ui/Button';
import { GlassBackground } from '../../src/components/ui/GlassBackground';
import { ProgressBar } from '../../src/components/ui/ProgressBar';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { MetricCard } from '../../src/components/sports/MetricCard';
import { StreakWeek } from '../../src/components/sports/StreakWeek';
import { PostCard } from '../../src/components/social/PostCard';
import { OfflineBanner } from '../../src/components/ui/OfflineBanner';
import { useTheme } from '../../src/providers/ThemeProvider';
import { MOCK_PHOTOS } from '../../src/services/mocks/fixtures';
import { useAppStore } from '../../src/stores/appStore';
import { useAuthStore } from '../../src/stores/authStore';
import { getContextualGreeting } from '../../src/utils/greeting';
import { formatChallengeProgress } from '../../src/utils/challengeGoals';

export default function HomeScreen() {
  const router = useRouter();
  const { width, fontScale } = useWindowDimensions();
  const compactMetrics = width / Math.max(fontScale, 1) < 360;
  const { colors, fonts, spacing, radius } = useTheme();
  const user = useAuthStore((s) => s.user);
  const stats = useAppStore((s) => s.stats);
  const posts = useAppStore((s) => s.posts);
  const challenges = useAppStore((s) => s.challenges);
  const unreadCount = useAppStore((s) => s.unreadCount);
  const blockedUserIds = useAppStore((s) => s.blockedUserIds);
  const toggleLike = useAppStore((s) => s.toggleLike);
  const feedPosts = posts
    .filter((post) => !blockedUserIds.includes(post.userId))
    .slice(0, 4);
  const [refreshing, setRefreshing] = useState(false);

  const activeChallenge = challenges.find((c) => c.id === 'challenge-30');

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 700);
  };

  return (
    <Screen scroll refreshing={refreshing} onRefresh={onRefresh} contentStyle={styles.content}>
      <OfflineBanner />
      <Animated.View entering={FadeInDown.duration(350)} style={styles.header}>
        <SpartanLogo variant="wordmark" size={54} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Notificações"
          onPress={() => router.push('/notifications')}
          style={[styles.iconBtn, { borderRadius: radius.lg }]}
        >
          <GlassBackground variant="clear" cornerRadius={radius.lg} />
          <Bell size={20} color={colors.textPrimary} style={styles.notificationIcon} />
          {unreadCount > 0 ? (
            <View style={[styles.dot, { backgroundColor: colors.primary }]} />
          ) : null}
        </Pressable>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(60).duration(350)} style={{ marginTop: 8 }}>
        <Text variant="body" color={colors.textSecondary}>
          {getContextualGreeting(user?.displayName)}
        </Text>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(100).duration(400)}
        style={[
          styles.hero,
          {
            borderRadius: radius.xl,
            borderColor: colors.border,
            marginTop: spacing.xl,
          },
        ]}
      >
        <Image source={{ uri: MOCK_PHOTOS.hero }} style={StyleSheet.absoluteFill} contentFit="cover" />
        <LinearGradient
          colors={['rgba(12,12,12,0.58)', 'rgba(12,12,12,0.9)']}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.heroContent}>
          <Text variant="caption" color={colors.primary} style={{ letterSpacing: 2 }}>
            DISCIPLINA DIÁRIA
          </Text>
          <Text
            style={{
              fontFamily: fonts.barlowExtraBold,
              fontSize: 40,
              lineHeight: 40,
              color: '#F4F3EF',
              textTransform: 'uppercase',
              marginTop: 6,
            }}
          >
            Vença{'\n'}o dia.
          </Text>
          <Text variant="bodySmall" color="#F4F3EF" style={{ marginTop: 8, marginBottom: 16 }}>
            Seu próximo nível começa agora.
          </Text>
          <Button
            label="Registrar treino"
            fullWidth={false}
            onPress={() => router.push('/(tabs)/train')}
            style={{ alignSelf: 'flex-start', paddingHorizontal: 18 }}
          />
        </View>
      </Animated.View>

      <View style={[styles.metrics, compactMetrics && styles.compactMetrics, { marginTop: spacing.xl }]}>
        <MetricCard
          compact={compactMetrics}
          label="Pontos"
          value={stats.weeklyPoints.toLocaleString('pt-BR')}
          icon={<Zap size={14} color={colors.primary} />}
        />
        <MetricCard
          compact={compactMetrics}
          label="Sequência"
          value={`${user?.streak ?? 0} dias`}
          icon={<Flame size={14} color={colors.primary} />}
        />
        <MetricCard
          compact={compactMetrics}
          label="Treinos"
          value={`${stats.weeklyWorkouts}`}
          icon={<Target size={14} color={colors.primary} />}
        />
      </View>

      {activeChallenge ? (
        <View style={{ marginTop: spacing.xl, padding: spacing.base }}>
          <GlassBackground cornerRadius={radius.xl} />
          <View style={styles.challengeTop}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text variant="caption" color={colors.primary}>
                DESAFIO ATIVO
              </Text>
              <Text variant="heading3">{activeChallenge.name}</Text>
              <Text variant="caption" color={colors.textMuted}>
                {activeChallenge.participantCount} participantes · {activeChallenge.daysRemaining}{' '}
                dias restantes
              </Text>
            </View>
            <AvatarGroup uris={activeChallenge.participantAvatars} />
          </View>
          <View style={{ marginTop: 14, gap: 8 }}>
            <View style={styles.rowBetween}>
              <Text variant="bodySmall" color={colors.textSecondary}>
                {formatChallengeProgress(activeChallenge)}
              </Text>
              <Text variant="caption" color={colors.primary}>
                {activeChallenge.currentUserPosition}º lugar
              </Text>
            </View>
            <ProgressBar
              progress={
                (activeChallenge.currentUserProgress ?? 0) / activeChallenge.goalValue
              }
            />
          </View>
          <Button
            label="Ver desafio"
            variant="ghost"
            onPress={() =>
              router.push(`/challenge/${activeChallenge.id}` as never)
            }
            style={{ marginTop: 12 }}
          />
        </View>
      ) : null}

      <View style={{ marginTop: spacing.xl, gap: 12 }}>
        <Text variant="heading3">Atividade semanal</Text>
        <View style={{ padding: spacing.base }}>
          <GlassBackground cornerRadius={radius.xl} />
          <StreakWeek activeDays={stats.activeDaysThisWeek} />
        </View>
      </View>

      <View style={{ marginTop: spacing.xxl, gap: 14 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text variant="heading3">Atividade dos amigos</Text>
          <Pressable onPress={() => router.push('/feed' as never)} hitSlop={8}>
            <Text variant="caption" color={colors.primary}>
              Ver tudo
            </Text>
          </Pressable>
        </View>
        {feedPosts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            onLike={() => toggleLike(post.id)}
            onOpen={() => router.push(`/feed/${post.id}` as never)}
            onComment={() => router.push(`/feed/${post.id}` as never)}
            onPressUser={() => router.push(`/user/${post.userId}` as never)}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 800,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationIcon: {
    position: 'relative',
  },
  dot: {
    position: 'absolute',
    top: 8,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 99,
  },
  hero: {
    minHeight: 250,
    overflow: 'hidden',
    borderWidth: 1,
  },
  heroContent: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 18,
  },
  metrics: {
    flexDirection: 'row',
    gap: 10,
  },
  compactMetrics: {
    flexDirection: 'column',
  },
  challengeTop: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
