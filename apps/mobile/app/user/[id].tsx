import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Avatar } from '../../src/components/ui/Avatar';
import { Badge } from '../../src/components/ui/Badge';
import { Button } from '../../src/components/ui/Button';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { MetricCard } from '../../src/components/sports/MetricCard';
import { env } from '../../src/config/env';
import { usersApi } from '../../src/services/api/usersApi';
import { getLevelFromXp } from '../../src/utils/levels';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useAppStore } from '../../src/stores/appStore';
import { useAuthStore } from '../../src/stores/authStore';
import { ACTIVITY_META } from '../../src/constants/activity';
import { formatDuration } from '../../src/utils/scoring';
import type { User } from '../../src/types/models';

export default function UserProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors, fonts, radius, spacing } = useTheme();
  const me = useAuthStore((s) => s.user);
  const activities = useAppStore((s) => s.activities);
  const posts = useAppStore((s) => s.posts);
  const followingIds = useAppStore((s) => s.followingIds);
  const blockedUserIds = useAppStore((s) => s.blockedUserIds);
  const toggleFollow = useAppStore((s) => s.toggleFollow);
  const blockUser = useAppStore((s) => s.blockUser);
  const unblockUser = useAppStore((s) => s.unblockUser);
  const [remoteUser, setRemoteUser] = useState<User | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      if (!id || me?.id === id || env.useMocks) return;
      try {
        const apiUser = await usersApi.byId(id);
        if (cancelled) return;
        const level = getLevelFromXp(apiUser.xp);
        setRemoteUser({
          id: apiUser.id,
          email: apiUser.email,
          displayName: apiUser.displayName,
          username: apiUser.username,
          bio: apiUser.bio,
          level: level.level,
          levelName: level.name,
          xp: apiUser.xp,
          xpToNextLevel: level.maxXp === null ? 0 : Math.max(0, level.maxXp - apiUser.xp + 1),
          streak: 0,
          longestStreak: 0,
          totalWorkouts: 0,
          friendsCount: 0,
          achievementsCount: 0,
          isPrivate: apiUser.isPrivate,
          isPro: apiUser.isPro,
          favoriteSports: (apiUser.favoriteSports as User['favoriteSports']) ?? [],
          createdAt: apiUser.createdAt ?? new Date().toISOString(),
        });
      } catch {
        if (!cancelled) setNotFound(true);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [id, me?.id]);

  const user = useMemo(() => {
    if (me?.id === id) return me;
    if (remoteUser) return remoteUser;
    const fromPost = posts.find((post) => post.userId === id);
    if (fromPost) {
      return {
        id,
        email: '',
        displayName: fromPost.displayName,
        username: fromPost.username,
        avatarUrl: fromPost.avatarUrl,
        bio: '',
        level: 1,
        levelName: 'Recruta' as const,
        xp: 0,
        xpToNextLevel: 499,
        streak: 0,
        longestStreak: 0,
        totalWorkouts: 0,
        friendsCount: 0,
        achievementsCount: 0,
        isPrivate: false,
        isPro: false,
        favoriteSports: [],
        createdAt: fromPost.createdAt,
      };
    }
    return null;
  }, [id, me, posts, remoteUser]);

  if (!user) {
    return (
      <Screen edges={['top', 'left', 'right', 'bottom']}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Text variant="bodySmall" color={colors.textSecondary}>
            Voltar
          </Text>
        </Pressable>
        <Text variant="heading3" style={{ marginTop: 24 }}>
          {notFound ? 'Usuário não encontrado' : 'Carregando perfil...'}
        </Text>
      </Screen>
    );
  }

  const isMe = user.id === me?.id;
  const following = followingIds.includes(user.id);
  const blocked = blockedUserIds.includes(user.id);

  const recent = useMemo(() => {
    const fromActivities = activities
      .filter((a) => a.userId === user.id)
      .slice(0, 5);
    if (fromActivities.length) return fromActivities;
    return posts
      .filter((p) => p.userId === user.id)
      .slice(0, 5)
      .map((post) => ({
        id: post.activityId ?? post.id,
        type: post.activityType ?? 'OTHER',
        description: post.title,
        durationSeconds: post.durationSeconds ?? 0,
        pointsAwarded: post.pointsAwarded,
      }));
  }, [activities, posts, user.id]);

  const openMenu = () => {
    Alert.alert(user.displayName, 'Ações', [
      blocked
        ? {
            text: 'Desbloquear',
            onPress: () => unblockUser(user.id),
          }
        : {
            text: 'Bloquear',
            style: 'destructive',
            onPress: () => {
              blockUser(user.id);
              Alert.alert('Bloqueado', `${user.displayName} não aparecerá no feed.`);
            },
          },
      {
        text: 'Denunciar',
        onPress: () => Alert.alert('Denúncia enviada', 'Vamos analisar este perfil.'),
      },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Text variant="bodySmall" color={colors.textSecondary}>
            Voltar
          </Text>
        </Pressable>
        {!isMe ? (
          <Pressable onPress={openMenu} hitSlop={10}>
            <Text variant="bodySmall" color={colors.primary}>
              Mais
            </Text>
          </Pressable>
        ) : null}
      </View>

      <View style={[styles.hero, { borderColor: colors.border, backgroundColor: colors.surface, borderRadius: radius.xl }]}>
        <Avatar uri={user.avatarUrl} name={user.displayName} size={84} ringColor={colors.primary} />
        <Text variant="heading2" style={{ marginTop: 12 }}>
          {user.displayName}
        </Text>
        <Text variant="bodySmall" color={colors.textMuted}>
          @{user.username}
        </Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
          <Badge label={`Nível ${user.level} · ${user.levelName}`} tone="primary" />
          {user.isPro ? <Badge label="PRO" tone="gold" /> : null}
        </View>
        {user.bio ? (
          <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 12, textAlign: 'center' }}>
            {user.bio}
          </Text>
        ) : null}
      </View>

      <View style={[styles.metrics, { marginTop: spacing.base }]}>
        <MetricCard label="Sequência" value={`${user.streak}d`} />
        <MetricCard label="Treinos" value={`${user.totalWorkouts}`} />
        <MetricCard label="Amigos" value={`${user.friendsCount}`} />
      </View>

      {!isMe ? (
        <View style={{ marginTop: 16, gap: 10 }}>
          <Button
            label={following ? 'Seguindo' : 'Seguir'}
            variant={following ? 'secondary' : 'primary'}
            onPress={() => toggleFollow(user.id)}
          />
          <Button
            label="Desafiar"
            variant="ghost"
            onPress={() => router.push('/challenge/create' as never)}
          />
        </View>
      ) : (
        <Button
          label="Editar meu perfil"
          variant="secondary"
          style={{ marginTop: 16 }}
          onPress={() => router.push('/settings/profile' as never)}
        />
      )}

      <Text variant="heading3" style={{ marginTop: 24, marginBottom: 12 }}>
        Atividades recentes
      </Text>
      <View style={{ gap: 10 }}>
        {recent.map((item) => (
          <View
            key={item.id}
            style={[
              styles.row,
              {
                borderColor: colors.border,
                backgroundColor: colors.surface,
                borderRadius: radius.lg,
              },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text variant="heading3" style={{ fontSize: 15 }}>
                {'type' in item && item.type in ACTIVITY_META
                  ? ACTIVITY_META[item.type as keyof typeof ACTIVITY_META].label
                  : 'Treino'}
              </Text>
              <Text variant="caption" color={colors.textMuted}>
                {item.description || 'Sem descrição'}
                {item.durationSeconds
                  ? ` · ${formatDuration(item.durationSeconds)}`
                  : ''}
              </Text>
            </View>
            <Text variant="caption" color={colors.primary}>
              +{item.pointsAwarded ?? 0}
            </Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  hero: {
    marginTop: 18,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
  },
  metrics: {
    flexDirection: 'row',
    gap: 10,
  },
  row: {
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
});
