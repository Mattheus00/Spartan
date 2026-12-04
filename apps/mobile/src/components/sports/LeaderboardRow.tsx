import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { TrendingDown, TrendingUp, Minus } from 'lucide-react-native';
import { useTheme } from '../../providers/ThemeProvider';
import type { LeaderboardEntry } from '../../types/models';
import { Avatar } from '../ui/Avatar';
import { Text } from '../ui/Text';

type LeaderboardRowProps = {
  entry: LeaderboardEntry;
  onPress?: () => void;
};

export function LeaderboardRow({ entry, onPress }: LeaderboardRowProps) {
  const { colors, radius, fonts } = useTheme();

  const MovementIcon =
    entry.positionChange > 0
      ? TrendingUp
      : entry.positionChange < 0
        ? TrendingDown
        : Minus;

  const movementColor =
    entry.positionChange > 0
      ? colors.success
      : entry.positionChange < 0
        ? colors.error
        : colors.textMuted;

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.row,
        {
          backgroundColor: entry.isCurrentUser
            ? 'rgba(255,100,28,0.10)'
            : colors.surface,
          borderColor: entry.isCurrentUser ? colors.primary : colors.border,
          borderRadius: radius.lg,
        },
      ]}
    >
      <Text
        style={{
          width: 28,
          fontFamily: fonts.barlowBold,
          fontSize: 18,
          color: colors.textSecondary,
        }}
      >
        {entry.position}
      </Text>
      <Avatar uri={entry.avatarUrl} name={entry.displayName} size={40} />
      <View style={{ flex: 1 }}>
        <Text variant="heading3" style={{ fontSize: 15 }}>
          {entry.isCurrentUser ? 'Você' : entry.displayName}
        </Text>
        <Text variant="caption" color={colors.textMuted}>
          {entry.completedActivities} treinos
        </Text>
      </View>
      <View style={styles.right}>
        <Text
          style={{
            fontFamily: fonts.barlowBold,
            fontSize: 20,
            color: colors.primary,
          }}
        >
          {entry.points}
        </Text>
        <View style={styles.movement}>
          <MovementIcon size={14} color={movementColor} />
          <Text variant="caption" color={movementColor}>
            {entry.positionChange === 0
              ? '—'
              : Math.abs(entry.positionChange)}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
  },
  right: {
    alignItems: 'flex-end',
    gap: 2,
  },
  movement: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
});
