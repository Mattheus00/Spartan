import React, { useId } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  Crown, Dumbbell, Flame, Layers3, LockKeyhole, Mountain, RotateCcw,
  Route, Shield, Sparkles, Sun, Timer, Trophy, UsersRound,
} from 'lucide-react-native';
import Svg, { Defs, G, LinearGradient, Path, Stop } from 'react-native-svg';
import { RARITY_LABELS } from '../../constants/achievements';
import { useTheme } from '../../providers/ThemeProvider';
import { formatMedalProgress, type Medal } from '../../utils/achievements';
import { ProgressBar } from '../ui/ProgressBar';
import { Text } from '../ui/Text';

const glyphs = {
  crown: Crown, dumbbell: Dumbbell, flame: Flame, layers: Layers3, mountain: Mountain,
  return: RotateCcw, route: Route, shield: Shield, spark: Sparkles, sun: Sun,
  timer: Timer, trophy: Trophy, users: UsersRound,
} as const;

const frames = {
  Treinos: 'M48 23 78 34 79 55Q79 76 48 91 17 76 17 55L18 34Z',
  Constância: 'M48 23A34 34 0 1 1 48 91 34 34 0 1 1 48 23Z',
  Distância: 'M34 24H62L80 42V70L62 88H34L16 70V42Z',
  Desafios: 'M48 22 79 40 78 70 48 91 18 70 17 40Z',
} as const;

const metals = {
  COMMON: { light: '#EFBE91', mid: '#AB704A', dark: '#683D25', ink: '#3C2115' },
  RARE: { light: '#E6E6DA', mid: '#9AA6A7', dark: '#535C61', ink: '#263234' },
  EPIC: { light: '#FFD1A0', mid: '#E38B53', dark: '#8A341A', ink: '#55220D' },
  LEGENDARY: { light: '#FFF0AE', mid: '#D6AA5E', dark: '#8A641E', ink: '#50360F' },
  locked: { light: '#9E988F', mid: '#6C6660', dark: '#3C3937', ink: '#282422' },
} as const;

const rankNotches = { COMMON: 1, RARE: 2, EPIC: 3, LEGENDARY: 4 } as const;

export function MedalArt({ medal, size = 86 }: { medal: Medal; size?: number }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const metal = metals[medal.unlocked ? medal.rarity : 'locked'];
  const shape = frames[medal.category];
  const Icon = glyphs[medal.symbol];
  const notches = rankNotches[medal.rarity];

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      aria-hidden
      style={{ width: size, height: size * 104 / 96 }}
    >
      <Svg width="100%" height="100%" viewBox="0 0 96 104">
        <Defs>
          <LinearGradient id={`${id}rim`} x1="0%" y1="0%" x2="98%" y2="96%">
            <Stop offset="0" stopColor={metal.light} />
            <Stop offset="0.58" stopColor={metal.dark} />
            <Stop offset="1" stopColor={metal.mid} />
          </LinearGradient>
          <LinearGradient id={`${id}face`} x1="8%" y1="12%" x2="100%" y2="100%">
            <Stop offset="0" stopColor={metal.mid} />
            <Stop offset="0.38" stopColor={metal.light} />
            <Stop offset="0.72" stopColor={metal.mid} />
            <Stop offset="1" stopColor={metal.dark} />
          </LinearGradient>
        </Defs>
        <Path d="M30 9H46L58 40H42ZM50 9H66L54 40H38Z" fill={medal.unlocked ? '#773A27' : '#48423D'} />
        <Path d="M34 10 46 39M62 10 50 39" stroke={metal.light} strokeWidth={1.3} opacity={0.65} />
        <Path d={shape} transform="translate(0 3)" fill="#100C09" opacity={0.65} />
        <Path d={shape} fill={`url(#${id}rim)`} stroke={metal.ink} strokeWidth={2} />
        <G transform="translate(48 56) scale(.84) translate(-48 -56)">
          <Path d={shape} fill={`url(#${id}face)`} stroke={metal.light} strokeWidth={1.2} />
        </G>
        <G transform="translate(48 56) scale(.69) translate(-48 -56)">
          <Path d={shape} fill="none" stroke={metal.ink} strokeOpacity={0.43} strokeWidth={1.25} />
        </G>
        <Path
          d="M27 40l5-2m31 0 5 2M25 55l3 1m40 0 3-1M31 68l5 3m24 0 5-3"
          stroke={metal.ink}
          opacity={0.44}
          strokeLinecap="round"
          strokeWidth={1}
        />
        {Array.from({ length: notches }, (_, index) => {
          const x = 48 + (index - (notches - 1) / 2) * 5.5;
          return <Path key={x} d={`M${x} 74l1.6 2-1.6 2-1.6-2Z`} fill={metal.ink} />;
        })}
      </Svg>
      <View style={[styles.glyph, { top: size * 0.415 }]}>
        <Icon size={size * 0.29} strokeWidth={2.1} color={metal.ink} />
      </View>
    </View>
  );
}

export function MedalCard({
  medal,
  onPress,
  compact = false,
}: {
  medal: Medal;
  onPress: () => void;
  compact?: boolean;
}) {
  const { colors, radius } = useTheme();
  const rarity = RARITY_LABELS[medal.rarity];
  const progress = formatMedalProgress(medal);
  const detail = medal.unlocked ? 'Conquistada' : progress;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${medal.name}, ${rarity}, ${medal.unlocked ? 'conquistada' : 'bloqueada, ' + progress}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          borderColor: medal.unlocked && colors.background === '#0C0C0C' ? '#57402B' : colors.border,
          backgroundColor: pressed ? colors.surfaceElevated : colors.surface,
          borderRadius: radius.lg,
        },
        compact && styles.compact,
      ]}
    >
      <MedalArt medal={medal} size={compact ? 62 : 84} />
      <Text variant="heading3" align="center" style={styles.name}>{medal.name}</Text>
      <View style={styles.status}>
        {!medal.unlocked && <LockKeyhole size={11} color={colors.textSecondary} />}
        <Text variant="caption" color={medal.unlocked ? colors.primary : colors.textSecondary} align="center">
          {detail}
        </Text>
      </View>
      {!compact && (
        <View style={styles.footer}>
          <Text variant="caption" color={colors.textMuted} align="center">{rarity}</Text>
          {!medal.unlocked && <ProgressBar progress={medal.progress / medal.target} height={3} />}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  glyph: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  card: {
    flex: 1,
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingTop: 4,
    paddingBottom: 12,
    minHeight: 178,
  },
  compact: {
    minHeight: 124,
    paddingBottom: 10,
  },
  name: {
    fontSize: 15,
    lineHeight: 19,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  footer: {
    width: '100%',
    marginTop: 'auto',
    gap: 5,
  },
});
