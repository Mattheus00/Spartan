import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useTheme } from '../../providers/ThemeProvider';
import { Text } from './Text';

type AvatarProps = {
  uri?: string;
  name?: string;
  size?: number;
  ringColor?: string;
};

export function Avatar({ uri, name, size = 40, ringColor }: AvatarProps) {
  const { colors, fonts } = useTheme();
  const initials =
    name
      ?.split(' ')
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() ?? '?';

  return (
    <View
      style={[
        styles.wrap,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: ringColor ?? colors.border,
          backgroundColor: colors.surfaceElevated,
        },
      ]}
    >
      {uri ? (
        <Image
          source={{ uri }}
          style={{ width: size, height: size, borderRadius: size / 2 }}
          contentFit="cover"
          transition={200}
        />
      ) : (
        <Text
          style={{
            fontFamily: fonts.interSemiBold,
            fontSize: size * 0.34,
            color: colors.textPrimary,
          }}
        >
          {initials}
        </Text>
      )}
    </View>
  );
}

type AvatarGroupProps = {
  uris: string[];
  size?: number;
  max?: number;
};

export function AvatarGroup({ uris, size = 28, max = 4 }: AvatarGroupProps) {
  const { colors } = useTheme();
  const visible = uris.slice(0, max);
  const remaining = uris.length - visible.length;

  return (
    <View style={styles.group}>
      {visible.map((uri, index) => (
        <View
          key={`${uri}-${index}`}
          style={{ marginLeft: index === 0 ? 0 : -8, zIndex: visible.length - index }}
        >
          <Avatar uri={uri} size={size} ringColor={colors.background} />
        </View>
      ))}
      {remaining > 0 ? (
        <View
          style={[
            styles.more,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              marginLeft: -8,
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.background,
            },
          ]}
        >
          <Text variant="caption" color={colors.textSecondary}>
            +{remaining}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  group: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  more: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
});
