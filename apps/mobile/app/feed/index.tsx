import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { PostCard } from '../../src/components/social/PostCard';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { Screen } from '../../src/components/ui/Screen';
import { SegmentedControl } from '../../src/components/ui/SegmentedControl';
import { Text } from '../../src/components/ui/Text';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useAppStore } from '../../src/stores/appStore';
import { useAuthStore } from '../../src/stores/authStore';

type FeedFilter = 'friends' | 'challenges' | 'mine';

export default function FeedScreen() {
  const router = useRouter();
  const { colors, fonts } = useTheme();
  const userId = useAuthStore((s) => s.user?.id);
  const posts = useAppStore((s) => s.posts);
  const followingIds = useAppStore((s) => s.followingIds);
  const blockedUserIds = useAppStore((s) => s.blockedUserIds);
  const reportedPostIds = useAppStore((s) => s.reportedPostIds);
  const toggleLike = useAppStore((s) => s.toggleLike);
  const [filter, setFilter] = useState<FeedFilter>('friends');
  const [refreshing, setRefreshing] = useState(false);

  const filtered = useMemo(() => {
    return posts.filter((post) => {
      if (blockedUserIds.includes(post.userId)) return false;
      if (reportedPostIds.includes(post.id)) return false;
      if (filter === 'mine') return post.userId === userId;
      if (filter === 'challenges') return Boolean(post.challengeName);
      return post.userId === userId || followingIds.includes(post.userId);
    });
  }, [blockedUserIds, filter, followingIds, posts, reportedPostIds, userId]);

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise((r) => setTimeout(r, 600));
    setRefreshing(false);
  };

  return (
    <Screen
      scroll
      edges={['top', 'left', 'right', 'bottom']}
      refreshing={refreshing}
      onRefresh={onRefresh}
    >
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
        Feed
      </Text>

      <View style={{ marginTop: 16, marginBottom: 16 }}>
        <SegmentedControl
          value={filter}
          onChange={setFilter}
          options={[
            { label: 'Amigos', value: 'friends' },
            { label: 'Desafios', value: 'challenges' },
            { label: 'Meus', value: 'mine' },
          ]}
        />
      </View>

      {filtered.length === 0 ? (
        <EmptyState
          title="Nada por aqui"
          description="Siga amigos ou registre um treino para alimentar o feed."
        />
      ) : (
        <View style={{ gap: 14 }}>
          {filtered.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onLike={() => toggleLike(post.id)}
              onOpen={() => router.push(`/feed/${post.id}` as never)}
              onComment={() => router.push(`/feed/${post.id}` as never)}
              onMore={() => router.push(`/user/${post.userId}` as never)}
            />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({});
