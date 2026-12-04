import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Button } from '../../src/components/ui/Button';
import { OnboardingProgress } from '../../src/components/ui/OnboardingProgress';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { useTheme } from '../../src/providers/ThemeProvider';
import { GOAL_OPTIONS, useOnboardingStore } from '../../src/stores/onboardingStore';

export default function GoalsScreen() {
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const goals = useOnboardingStore((s) => s.goals);
  const toggleGoal = useOnboardingStore((s) => s.toggleGoal);

  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']}>
      <OnboardingProgress step={1} />
      <Animated.View entering={FadeInDown.duration(350)} style={{ marginTop: 24 }}>
        <Text
          style={{
            fontFamily: fonts.barlowExtraBold,
            fontSize: 36,
            lineHeight: 38,
            textTransform: 'uppercase',
          }}
        >
          O que te{'\n'}move?
        </Text>
        <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 10 }}>
          Selecione um ou mais objetivos. Você pode mudar depois.
        </Text>
      </Animated.View>

      <View style={{ marginTop: 24, gap: 10 }}>
        {GOAL_OPTIONS.map((option, index) => {
          const selected = goals.includes(option.id);
          return (
            <Animated.View key={option.id} entering={FadeInDown.delay(index * 40).duration(300)}>
              <Pressable
                onPress={() => toggleGoal(option.id)}
                style={[
                  styles.option,
                  {
                    borderRadius: radius.lg,
                    borderColor: selected ? colors.primary : colors.border,
                    backgroundColor: selected ? 'rgba(255,100,28,0.12)' : colors.surface,
                  },
                ]}
              >
                <Text variant="heading3" style={{ fontSize: 16 }}>
                  {option.label}
                </Text>
              </Pressable>
            </Animated.View>
          );
        })}
      </View>

      <View style={{ marginTop: 28, gap: 10 }}>
        <Button
          label="Continuar"
          disabled={goals.length === 0}
          onPress={() => router.push('/onboarding/sports' as never)}
        />
        <Button
          label="Pular"
          variant="ghost"
          onPress={() => router.push('/onboarding/sports' as never)}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  option: {
    borderWidth: 1,
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
});
