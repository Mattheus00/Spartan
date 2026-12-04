import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Heart, MessageCircle, Share2, MoreHorizontal } from 'lucide-react-native';
import { useTheme } from '../../providers/ThemeProvider';
import type { Post } from '../../types/models';
import { Text } from '../ui/Text';
import { Avatar } from '../ui/Avatar';
import { GlassBackground } from '../ui/GlassBackground';
import { formatDistance, formatDuration } from '../../utils/scoring';
import { ACTIVITY_META } from '../../constants/activity';

type PostCardProps = {
  post: Post;
  onLike?: () => void;
  onOpen?: () => void;
  onComment?: () => void;
  onMore?: () => void;
  onPressUser?: () => void;
};

function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const hours = Math.floor(diff / 3_600_000);
  if (hours < 1) return 'agora';
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
}

export function PostCard({
  post,
  onLike,
  onOpen,
  onComment,
  onMore,
  onPressUser,
}: PostCardProps) {
  const { colors, radius, spacing, fonts } = useTheme();
  const sportLabel = post.activityType
    ? ACTIVITY_META[post.activityType].label
    : undefined;

  return (
    <Pressable
      onPress={onOpen}
      style={{ borderRadius: radius.xl, padding: spacing.base, gap: spacing.md }}
    >
      <GlassBackground cornerRadius={radius.xl} />
      <View style={styles.header}>
        <Pressable
          onPress={(e) => {
            e.stopPropagation?.();
            onPressUser?.();
          }}
        >
          <Avatar uri={post.avatarUrl} name={post.displayName} size={42} />
        </Pressable>
        <Pressable
          style={{ flex: 1 }}
          onPress={(e) => {
            e.stopPropagation?.();
            onPressUser?.();
          }}
        >
          <Text variant="heading3" style={{ fontSize: 16 }}>
            {post.displayName}
          </Text>
          <Text variant="caption" color={colors.textMuted}>
            {relativeTime(post.createdAt)}
            {sportLabel ? ` · ${sportLabel}` : ''}
          </Text>
        </Pressable>
        <Pressable
          hitSlop={8}
          accessibilityLabel="Mais opções"
          onPress={(e) => {
            e.stopPropagation?.();
            onMore?.();
          }}
        >
          <MoreHorizontal size={20} color={colors.textMuted} />
        </Pressable>
      </View>

      <View style={{ gap: 4 }}>
        <Text
          style={{
            fontFamily: fonts.barlowBold,
            fontSize: 22,
            lineHeight: 24,
            letterSpacing: 0.4,
            textTransform: 'uppercase',
          }}
        >
          {post.title}
        </Text>
        {post.description ? (
          <Text variant="bodySmall" color={colors.textSecondary}>
            {post.description}
          </Text>
        ) : null}
      </View>

      {post.photoUrl ? (
        <View
          style={[
            styles.photoFrame,
            {
              borderRadius: radius.lg,
              backgroundColor: colors.surfaceSecondary,
            },
          ]}
        >
          <Image
            source={{ uri: post.photoUrl }}
            style={styles.photo}
            contentFit="cover"
            transition={250}
            cachePolicy="memory"
          />
        </View>
      ) : null}

      {(post.durationSeconds || post.distanceMeters || post.pointsAwarded) && (
        <View style={styles.metrics}>
          {post.durationSeconds ? (
            <MetricChip label="Duração" value={formatDuration(post.durationSeconds)} />
          ) : null}
          {post.distanceMeters ? (
            <MetricChip label="Distância" value={formatDistance(post.distanceMeters) ?? ''} />
          ) : null}
          {post.paceLabel ? <MetricChip label="Ritmo" value={post.paceLabel} /> : null}
          {post.pointsAwarded ? (
            <MetricChip label="Pontos" value={`+${post.pointsAwarded}`} accent />
          ) : null}
        </View>
      )}

      {post.challengeName ? (
        <Text variant="caption" color={colors.primary}>
          {post.challengeName}
        </Text>
      ) : null}

      <View style={styles.actions}>
        <Pressable
          onPress={(e) => {
            e.stopPropagation?.();
            onLike?.();
          }}
          style={styles.action}
          accessibilityRole="button"
          accessibilityLabel={post.likedByMe ? 'Descurtir' : 'Curtir'}
        >
          <Heart
            size={20}
            color={post.likedByMe ? colors.primary : colors.textMuted}
            fill={post.likedByMe ? colors.primary : 'transparent'}
          />
          <Text variant="caption" color={colors.textSecondary}>
            {post.likesCount}
          </Text>
        </Pressable>
        <Pressable
          style={styles.action}
          onPress={(e) => {
            e.stopPropagation?.();
            onComment?.();
          }}
        >
          <MessageCircle size={20} color={colors.textMuted} />
          <Text variant="caption" color={colors.textSecondary}>
            {post.commentsCount}
          </Text>
        </Pressable>
        <View style={[styles.action, { marginLeft: 'auto' }]}>
          <Share2 size={20} color={colors.textMuted} />
        </View>
      </View>
    </Pressable>
  );
}

function MetricChip({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  const { colors, radius } = useTheme();
  return (
    <View
      style={[
        styles.chip,
        {
          backgroundColor: colors.surfaceSecondary,
          borderRadius: radius.sm,
        },
      ]}
    >
      <Text variant="caption" color={colors.textMuted}>
        {label}
      </Text>
      <Text
        variant="bodySmall"
        color={accent ? colors.primary : colors.textPrimary}
        style={{ fontWeight: '600' }}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  metrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 2,
    minWidth: 78,
  },
  photoFrame: {
    width: '100%',
    alignSelf: 'stretch',
    overflow: 'hidden',
    minHeight: 220,
  },
  photo: {
    width: '100%',
    height: 220,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    paddingTop: 4,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
