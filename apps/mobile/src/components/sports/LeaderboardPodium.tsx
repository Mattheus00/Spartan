import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Crown } from 'lucide-react-native';
import { useTheme } from '../../providers/ThemeProvider';
import type { LeaderboardEntry } from '../../types/models';
import { Avatar } from '../ui/Avatar';
import { Text } from '../ui/Text';

type LeaderboardPodiumProps = {
  entries: LeaderboardEntry[];
};

function PodiumPlace({
  entry,
  place,
  height,
  color,
  avatarSize,
  crowned,
}: {
  entry?: LeaderboardEntry;
  place: number;
  height: number;
  color: string;
  avatarSize: number;
  crowned?: boolean;
}) {
  const { colors, fonts, radius } = useTheme();
  if (!entry) return <View style={{ flex: 1 }} />;

  return (
    <View style={styles.place}>
      {crowned ? (
        <Crown size={18} color={colors.gold} fill={colors.gold} />
      ) : (
        <View style={{ height: 18 }} />
      )}
      <Avatar uri={entry.avatarUrl} name={entry.displayName} size={avatarSize} ringColor={color} />
      <Text
        numberOfLines={1}
        style={{
          fontFamily: fonts.interSemiBold,
          fontSize: 13,
          marginTop: 8,
          textAlign: 'center',
        }}
      >
        {entry.isCurrentUser ? 'Você' : entry.displayName.split(' ')[0]}
      </Text>
      <Text
        style={{
          fontFamily: fonts.barlowBold,
          fontSize: 18,
          color: colors.primary,
        }}
      >
        {entry.points}
      </Text>
      <View
        style={[
          styles.base,
          {
            height,
            backgroundColor: colors.surface,
            borderColor: color,
            borderRadius: radius.md,
          },
        ]}
      >
        <Text
          style={{
            fontFamily: fonts.barlowExtraBold,
            fontSize: 28,
            color,
          }}
        >
          {place}
        </Text>
      </View>
    </View>
  );
}

export function LeaderboardPodium({ entries }: LeaderboardPodiumProps) {
  const { colors } = useTheme();
  const first = entries.find((e) => e.position === 1);
  const second = entries.find((e) => e.position === 2);
  const third = entries.find((e) => e.position === 3);

  return (
    <View style={styles.row}>
      <PodiumPlace
        entry={second}
        place={2}
        height={96}
        color={colors.silver}
        avatarSize={56}
      />
      <PodiumPlace
        entry={first}
        place={1}
        height={124}
        color={colors.gold}
        avatarSize={72}
        crowned
      />
      <PodiumPlace
        entry={third}
        place={3}
        height={84}
        color={colors.bronze}
        avatarSize={52}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    paddingTop: 8,
  },
  place: {
    flex: 1,
    alignItems: 'center',
  },
  base: {
    width: '100%',
    marginTop: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
