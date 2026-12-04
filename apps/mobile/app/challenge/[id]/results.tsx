import React, { useEffect } from 'react';
import { Pressable, Share, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
} from 'react-native-reanimated';
import { LeaderboardPodium } from '../../../src/components/sports/LeaderboardPodium';
import { LeaderboardRow } from '../../../src/components/sports/LeaderboardRow';
import { Button } from '../../../src/components/ui/Button';
import { Screen } from '../../../src/components/ui/Screen';
import { Text } from '../../../src/components/ui/Text';
import { useTheme } from '../../../src/providers/ThemeProvider';
import { useAppStore } from '../../../src/stores/appStore';

export default function ChallengeResultsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors, fonts } = useTheme();
  const challenge = useAppStore((s) => s.challenges.find((c) => c.id === id));
  const leaderboard = useAppStore((s) => s.leaderboard);
  const scale = useSharedValue(0.85);

  useEffect(() => {
    scale.value = withDelay(120, withSpring(1, { damping: 12 }));
  }, [scale]);

  const heroStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']}>
      <Pressable onPress={() => router.back()} hitSlop={10}>
        <Text variant="bodySmall" color={colors.textSecondary}>
          Voltar
        </Text>
      </Pressable>

      <Animated.View style={[{ marginTop: 18, alignItems: 'center' }, heroStyle]}>
        <Text variant="caption" color={colors.primary} style={{ letterSpacing: 2 }}>
          RESULTADO FINAL
        </Text>
        <Text
          style={{
            fontFamily: fonts.barlowExtraBold,
            fontSize: 40,
            lineHeight: 42,
            textTransform: 'uppercase',
            textAlign: 'center',
            marginTop: 8,
          }}
        >
          {challenge?.name ?? 'Desafio'}
        </Text>
        <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 8 }}>
          A elite foi forjada. Agora compartilhe o legado.
        </Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(150).duration(400)} style={{ marginTop: 28 }}>
        <LeaderboardPodium entries={leaderboard} />
      </Animated.View>

      <View style={{ marginTop: 28, gap: 10 }}>
        {leaderboard.slice(3).map((entry, index) => (
          <Animated.View
            key={entry.userId}
            entering={FadeInDown.delay(220 + index * 40).duration(300)}
          >
            <LeaderboardRow entry={entry} />
          </Animated.View>
        ))}
      </View>

      <View style={{ marginTop: 28, gap: 10 }}>
        <Button
          label="Compartilhar resultado"
          onPress={() =>
            Share.share({
              message: `Resultado do desafio ${challenge?.name ?? 'Spartan'} — Built by discipline.`,
            })
          }
        />
        <Button
          label="Criar revanche"
          variant="secondary"
          onPress={() => router.push('/challenge/create' as never)}
        />
      </View>
    </Screen>
  );
}
