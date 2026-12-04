import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Bike, Dumbbell, Footprints, Activity, Waves } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Button } from '../../src/components/ui/Button';
import { OnboardingProgress } from '../../src/components/ui/OnboardingProgress';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { ACTIVITY_META } from '../../src/constants/activity';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useOnboardingStore } from '../../src/stores/onboardingStore';
import type { ActivityType } from '../../src/types/models';

const OPTIONS: ActivityType[] = [
  'STRENGTH',
  'RUNNING',
  'WALKING',
  'CYCLING',
  'FUNCTIONAL',
  'SWIMMING',
  'OTHER',
];

const ICONS = {
  STRENGTH: Dumbbell,
  RUNNING: Footprints,
  WALKING: Footprints,
  CYCLING: Bike,
  FUNCTIONAL: Activity,
  SWIMMING: Waves,
  OTHER: Dumbbell,
} as const;

export default function SportsScreen() {
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const sports = useOnboardingStore((s) => s.sports);
  const toggleSport = useOnboardingStore((s) => s.toggleSport);

  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']}>
      <OnboardingProgress step={2} />
      <Text
        style={{
          fontFamily: fonts.barlowExtraBold,
          fontSize: 36,
          lineHeight: 38,
          textTransform: 'uppercase',
          marginTop: 24,
        }}
      >
        Escolha sua{'\n'}arena.
      </Text>
      <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 10 }}>
        Quais modalidades fazem parte da sua rotina?
      </Text>

      <View style={styles.grid}>
        {OPTIONS.map((type, index) => {
          const selected = sports.includes(type);
          const Icon = ICONS[type];
          return (
            <Animated.View
              key={type}
              entering={FadeInDown.delay(index * 35).duration(300)}
              style={{ width: '48%' }}
            >
              <Pressable
                onPress={() => toggleSport(type)}
                style={[
                  styles.card,
                  {
                    borderRadius: radius.lg,
                    borderColor: selected ? colors.primary : colors.border,
                    backgroundColor: selected ? 'rgba(255,100,28,0.12)' : colors.surface,
                  },
                ]}
              >
                <Icon size={22} color={selected ? colors.primary : colors.textPrimary} />
                <Text variant="bodySmall">{ACTIVITY_META[type].label}</Text>
              </Pressable>
            </Animated.View>
          );
        })}
      </View>

      <View style={{ marginTop: 28, gap: 10 }}>
        <Button label="Continuar" onPress={() => router.push('/onboarding/profile' as never)} />
        <Button label="Pular" variant="ghost" onPress={() => router.push('/onboarding/profile' as never)} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 24,
  },
  card: {
    borderWidth: 1,
    minHeight: 96,
    padding: 14,
    gap: 12,
    justifyContent: 'space-between',
  },
});
