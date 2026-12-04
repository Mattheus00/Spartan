import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { SpartanLogo } from '../src/components/brand/SpartanLogo';
import { useAuthStore } from '../src/stores/authStore';

export default function SplashRoute() {
  const router = useRouter();
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hasCompletedOnboarding = useAuthStore((s) => s.hasCompletedOnboarding);

  const opacity = useSharedValue(0);
  const translateY = useSharedValue(12);
  const bandX = useSharedValue(-8);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) });
    translateY.value = withTiming(0, { duration: 500, easing: Easing.out(Easing.cubic) });
    bandX.value = withDelay(
      180,
      withTiming(0, { duration: 420, easing: Easing.out(Easing.cubic) }),
    );
  }, [opacity, translateY, bandX]);

  useEffect(() => {
    if (!isHydrated) return;

    const timer = setTimeout(() => {
      if (!isAuthenticated) {
        router.replace('/(auth)/welcome');
      } else if (!hasCompletedOnboarding) {
        router.replace('/onboarding/goals' as never);
      } else {
        router.replace('/(tabs)');
      }
    }, 900);

    return () => clearTimeout(timer);
  }, [isHydrated, isAuthenticated, hasCompletedOnboarding, router]);

  const contentStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  const bandStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: bandX.value }],
  }));

  return (
    <View style={[styles.container, { backgroundColor: '#0C0C0C' }]}>
      <Animated.View style={[styles.content, contentStyle]}>
        <Animated.View style={bandStyle}>
          <SpartanLogo size={96} variant="vertical" color="#FCF3E4" showSlogan />
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
  },
});
