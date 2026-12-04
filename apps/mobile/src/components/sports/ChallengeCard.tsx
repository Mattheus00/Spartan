import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../providers/ThemeProvider';
import type { Challenge } from '../../types/models';
import { formatChallengeProgress } from '../../utils/challengeGoals';
import { Text } from '../ui/Text';
import { AvatarGroup } from '../ui/Avatar';
import { ProgressBar } from '../ui/ProgressBar';
import { Badge } from '../ui/Badge';
import { GlassBackground } from '../ui/GlassBackground';

type ChallengeCardProps = {
  challenge: Challenge;
  onPress?: () => void;
};

export function ChallengeCard({ challenge, onPress }: ChallengeCardProps) {
  const { colors, radius, spacing, fonts } = useTheme();
  const progress =
    challenge.goalValue > 0
      ? Math.min(1, (challenge.currentUserProgress ?? 0) / challenge.goalValue)
      : 0;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.card,
        {
          borderRadius: radius.xl,
          backgroundColor: colors.surface,
          opacity: pressed ? 0.92 : 1,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        },
      ]}
    >
      <GlassBackground cornerRadius={radius.xl} />
      <View style={styles.coverWrap}>
        <Image
          source={{ uri: challenge.coverUrl }}
          style={styles.cover}
          contentFit="cover"
          transition={250}
        />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.85)']}
          style={StyleSheet.absoluteFill}
        />
        <View style={[styles.coverContent, { padding: spacing.base }]}>
          <Badge
            label={challenge.isOfficial ? 'Oficial' : challenge.status === 'FINISHED' ? 'Finalizado' : 'Ativo'}
            tone={challenge.status === 'FINISHED' ? 'neutral' : 'primary'}
          />
          <Text
            style={{
              fontFamily: fonts.barlowExtraBold,
              fontSize: 28,
              lineHeight: 30,
              letterSpacing: 1,
              color: '#F4F3EF',
              textTransform: 'uppercase',
            }}
          >
            {challenge.name}
          </Text>
          <Text variant="caption" color="#B4B4B4">
            {challenge.modalityLabel}
          </Text>
        </View>
      </View>

      <View style={{ padding: spacing.base, gap: 12 }}>
        <View style={styles.row}>
          <AvatarGroup uris={challenge.participantAvatars} />
          <Text variant="caption" color={colors.textMuted}>
            {challenge.participantCount} {challenge.participantCount === 1 ? 'participante' : 'participantes'}
          </Text>
        </View>

        {challenge.status === 'ACTIVE' ? (
          <>
            <View style={styles.rowBetween}>
              <Text variant="bodySmall" color={colors.textSecondary} style={styles.progressText}>
                {formatChallengeProgress(challenge)}
              </Text>
              <Text variant="caption" color={colors.primary}>
                {challenge.currentUserPosition}º lugar
              </Text>
            </View>
            <ProgressBar progress={progress} />
            <Text variant="caption" color={colors.textMuted}>
              {challenge.daysRemaining} dias restantes
            </Text>
          </>
        ) : (
          <Text variant="bodySmall" color={colors.textSecondary}>
            Posição final: {challenge.currentUserPosition}º
          </Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
  },
  coverWrap: {
    height: 160,
  },
  cover: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  coverContent: {
    flex: 1,
    justifyContent: 'flex-end',
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  progressText: {
    flexShrink: 1,
  },
});
