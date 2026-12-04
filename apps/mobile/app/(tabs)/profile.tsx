import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import {
  Flame,
  LogOut,
  Settings,
  Shield,
  Users,
} from 'lucide-react-native';
import { Avatar } from '../../src/components/ui/Avatar';
import { Badge } from '../../src/components/ui/Badge';
import { Button } from '../../src/components/ui/Button';
import { ProgressBar } from '../../src/components/ui/ProgressBar';
import { Screen } from '../../src/components/ui/Screen';
import { SegmentedControl } from '../../src/components/ui/SegmentedControl';
import { Text } from '../../src/components/ui/Text';
import { MetricCard } from '../../src/components/sports/MetricCard';
import { MedalCard } from '../../src/components/sports/MedalCard';
import { StreakWeek } from '../../src/components/sports/StreakWeek';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useAppStore } from '../../src/stores/appStore';
import { useAuthStore } from '../../src/stores/authStore';
import { useMedals } from '../../src/hooks/useMedals';
import { getXpProgress } from '../../src/utils/levels';

type ProfileTab = 'activities' | 'achievements' | 'stats';

const THEME_LABELS = {
  dark: 'Tema escuro',
  light: 'Tema claro',
  system: 'Tema do sistema',
} as const;

export default function ProfileScreen() {
  const router = useRouter();
  const { colors, fonts, radius, spacing } = useTheme();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const achievements = useMedals();
  const stats = useAppStore((s) => s.stats) ?? {
    weeklyPoints: 0,
    weeklyWorkouts: 0,
    weeklyMinutes: 0,
    monthlyDistanceMeters: 0,
    activeDaysThisWeek: [false, false, false, false, false, false, false],
  };
  const posts = useAppStore((s) => s.posts) ?? [];
  const setThemePreference = useAppStore((s) => s.setThemePreference);
  const themePreference = useAppStore((s) => s.themePreference);
  const [tab, setTab] = useState<ProfileTab>('achievements');

  if (!user) {
    return (
      <Screen>
        <EmptyAuth onLogin={() => router.replace('/(auth)/welcome')} />
      </Screen>
    );
  }

  const xp = getXpProgress(user.xp);
  const myPosts = posts.filter((p) => p.userId === user.id);
  const unlocked = achievements.filter((a) => a.unlocked);
  const showcase = [
    ...[...unlocked].sort((a, b) => (b.unlockedAt ?? '').localeCompare(a.unlockedAt ?? '')),
    ...achievements.filter((medal) => !medal.unlocked),
  ].slice(0, 4);

  return (
    <Screen scroll>
      <Animated.View entering={FadeInDown.duration(350)} style={styles.topBar}>
        <Text
          style={{
            fontFamily: fonts.barlowExtraBold,
            fontSize: 28,
            letterSpacing: 1,
            textTransform: 'uppercase',
          }}
        >
          Seu legado.
        </Text>
        <Pressable
          accessibilityLabel="Configurações"
          onPress={() => router.push('/settings' as never)}
          style={[
            styles.iconBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Settings size={18} color={colors.textPrimary} />
        </Pressable>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(80).duration(400)}
        style={[
          styles.heroCard,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.xl,
            padding: spacing.base,
          },
        ]}
      >
        <View style={styles.profileRow}>
          <Avatar uri={user.avatarUrl} name={user.displayName} size={84} ringColor={colors.primary} />
          <View style={{ flex: 1, gap: 6 }}>
            <Text variant="heading2" style={{ fontSize: 22 }}>
              {user.displayName}
            </Text>
            <Text variant="bodySmall" color={colors.textMuted}>
              @{user.username}
            </Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Badge label={`Nível ${user.level} · ${user.levelName}`} tone="primary" />
              {user.isPro ? <Badge label="PRO" tone="gold" /> : null}
            </View>
          </View>
        </View>

        {user.bio ? (
          <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 14 }}>
            {user.bio}
          </Text>
        ) : null}

        <View style={{ marginTop: 18, gap: 8 }}>
          <View style={styles.rowBetween}>
            <Text variant="caption" color={colors.textMuted}>
              XP {user.xp.toLocaleString('pt-BR')}
            </Text>
            <Text variant="caption" color={colors.textMuted}>
              Próximo nível em {user.xpToNextLevel.toLocaleString('pt-BR')}
            </Text>
          </View>
          <ProgressBar progress={xp.progress} />
        </View>

        <View style={[styles.statsRow, { marginTop: 18 }]}>
          <Stat label="Treinos" value={`${user.totalWorkouts}`} />
          <Stat label="Amigos" value={`${user.friendsCount}`} />
          <Stat label="Medalhas" value={`${unlocked.length}`} />
        </View>
      </Animated.View>

      <View style={[styles.metrics, { marginTop: spacing.xl }]}>
        <MetricCard
          label="Sequência"
          value={`${user.streak} dias`}
          icon={<Flame size={14} color={colors.primary} />}
        />
        <MetricCard
          label="Pontos/semana"
          value={`${stats.weeklyPoints}`}
          icon={<Shield size={14} color={colors.primary} />}
        />
        <MetricCard
          label="Amigos"
          value={`${user.friendsCount}`}
          icon={<Users size={14} color={colors.primary} />}
        />
      </View>

      <View style={{ marginTop: spacing.xl, gap: 12 }}>
        <Text variant="heading3">Constância</Text>
        <View
          style={{
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.xl,
            borderWidth: 1,
            padding: spacing.base,
          }}
        >
          <StreakWeek activeDays={stats.activeDaysThisWeek} />
        </View>
      </View>

      <View style={{ marginTop: spacing.xl }}>
        <SegmentedControl
          value={tab}
          onChange={setTab}
          options={[
            { label: 'Atividades', value: 'activities' },
            { label: 'Conquistas', value: 'achievements' },
            { label: 'Estatísticas', value: 'stats' },
          ]}
        />
      </View>

      <View style={{ marginTop: 16, gap: 12 }}>
        {tab === 'activities'
          ? myPosts.map((post) => (
              <View
                key={post.id}
                style={[
                  styles.listCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    borderRadius: radius.lg,
                  },
                ]}
              >
                <Text variant="heading3" style={{ fontSize: 16 }}>
                  {post.title}
                </Text>
                <Text variant="caption" color={colors.textMuted}>
                  +{post.pointsAwarded ?? 0} pts · {post.challengeName ?? 'Sem desafio'}
                </Text>
              </View>
            ))
          : null}

        {tab === 'achievements' ? (
          <View style={{ gap: 12 }}>
            <Button
              label="Ver todas as medalhas"
              variant="secondary"
              onPress={() => router.push('/achievements')}
            />
            <View style={styles.achievementsGrid}>
              {showcase.map((medal) => (
                <View key={medal.id} style={styles.achievement}>
                  <MedalCard
                    medal={medal}
                    compact
                    onPress={() => router.push({ pathname: '/achievements', params: { medal: medal.code } })}
                  />
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {tab === 'stats' ? (
          <View
            style={[
              styles.listCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.lg,
                gap: 10,
              },
            ]}
          >
            <Text variant="heading3">Resumo recente</Text>
            <Text variant="bodySmall" color={colors.textSecondary}>
              {stats.weeklyWorkouts} treinos na semana · {stats.weeklyMinutes} min ativos
            </Text>
            <Text variant="bodySmall" color={colors.textSecondary}>
              {(stats.monthlyDistanceMeters / 1000).toFixed(1)} km no mês
            </Text>
            <Text variant="bodySmall" color={colors.textSecondary}>
              {unlocked.length} conquistas desbloqueadas
            </Text>
          </View>
        ) : null}
      </View>

      {!user.isPro ? (
        <View
          style={[
            styles.proCard,
            {
              marginTop: spacing.xxl,
              borderRadius: radius.xl,
              borderColor: colors.border,
              backgroundColor: '#111111',
              padding: spacing.base,
            },
          ]}
        >
          <Text variant="caption" color={colors.primary} style={{ letterSpacing: 2 }}>
            SPARTAN PRO
          </Text>
          <Text
            style={{
              fontFamily: fonts.barlowExtraBold,
              fontSize: 28,
              lineHeight: 30,
              textTransform: 'uppercase',
              marginTop: 8,
              color: '#F4F3EF',
            }}
          >
            Não existe{'\n'}limite.
          </Text>
          <Text variant="bodySmall" color="#B4B4B4" style={{ marginTop: 8, marginBottom: 14 }}>
            Desafios ilimitados, estatísticas avançadas e identidade exclusiva.
          </Text>
          <Button
            label="Conhecer Spartan PRO"
            onPress={() => router.push('/premium' as never)}
          />
        </View>
      ) : null}

      <View style={{ marginTop: spacing.xl, gap: 10, marginBottom: 20 }}>
        <Button
          label="Editar perfil"
          variant="secondary"
          onPress={() => router.push('/settings/profile' as never)}
        />
        <Button
          label="Histórico de treinos"
          variant="secondary"
          onPress={() => router.push('/activities' as never)}
        />
        <Button
          label="Estatísticas"
          variant="secondary"
          onPress={() => router.push('/stats' as never)}
        />
        <Button
          label={THEME_LABELS[themePreference]}
          variant="secondary"
          onPress={() => {
            const next =
              themePreference === 'dark'
                ? 'light'
                : themePreference === 'light'
                  ? 'system'
                  : 'dark';
            setThemePreference(next);
          }}
        />
        <Button
          label="Sair"
          variant="ghost"
          leftIcon={<LogOut size={16} color={colors.textPrimary} />}
          onPress={() => {
            void (async () => {
              const { stashAccountSession } = await import(
                '../../src/stores/accountSession'
              );
              stashAccountSession();
              await logout();
              router.replace('/(auth)/welcome');
            })();
          }}
        />
      </View>
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  const { colors, fonts } = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', gap: 2 }}>
      <Text style={{ fontFamily: fonts.barlowBold, fontSize: 22 }}>{value}</Text>
      <Text variant="caption" color={colors.textMuted}>
        {label}
      </Text>
    </View>
  );
}

function EmptyAuth({ onLogin }: { onLogin: () => void }) {
  return (
    <View style={{ flex: 1, justifyContent: 'center', gap: 16, paddingTop: 80 }}>
      <Text variant="heading2" align="center">
        Entre para ver seu legado
      </Text>
      <Button label="Ir para boas-vindas" onPress={onLogin} />
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCard: {
    borderWidth: 1,
  },
  profileRow: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statsRow: {
    flexDirection: 'row',
  },
  metrics: {
    flexDirection: 'row',
    gap: 10,
  },
  listCard: {
    borderWidth: 1,
    padding: 14,
    gap: 4,
  },
  achievementsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  achievement: {
    width: '48%',
  },
  proCard: {
    borderWidth: 1,
  },
});
