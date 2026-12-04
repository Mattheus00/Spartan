import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ChartNoAxesColumnIncreasing,
  House,
  Plus,
  Trophy,
  UserRound,
} from 'lucide-react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../providers/ThemeProvider';
import { glassSpring } from '../../theme/motion';
import { GlassBackground } from '../ui/GlassBackground';
import { GlassSelection } from '../ui/GlassSelection';
import { Text } from '../ui/Text';

type TabRoute = {
  key: string;
  name: string;
};

type TabDescriptor = {
  options: {
    title?: string;
  };
};

type SpartanTabBarProps = {
  state: {
    index: number;
    routes: TabRoute[];
  };
  descriptors: Record<string, TabDescriptor>;
  bottom: number;
};

const ICONS = {
  index: House,
  challenges: Trophy,
  train: Plus,
  ranking: ChartNoAxesColumnIncreasing,
  profile: UserRound,
} as const;

const LABELS = {
  index: 'Início',
  challenges: 'Desafios',
  train: 'Treinar',
  ranking: 'Ranking',
  profile: 'Perfil',
} as const;

const TAB_HREFS = {
  index: '/(tabs)',
  challenges: '/(tabs)/challenges',
  train: '/(tabs)/train',
  ranking: '/(tabs)/ranking',
  profile: '/(tabs)/profile',
} as const;

export function SpartanTabBar({
  state,
  descriptors,
  bottom,
}: SpartanTabBarProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors, layout, radius } = useTheme();

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.position,
        {
          bottom,
          left: Math.max(insets.left + 8, 12),
          right: Math.max(insets.right + 8, 12),
        },
      ]}
    >
      <View
        style={[
          styles.dock,
          { minHeight: layout.tabBarHeight, borderRadius: radius.full },
        ]}
      >
        <GlassBackground variant="dock" cornerRadius={radius.full} />
        <GlassSelection
          count={state.routes.length}
          index={state.index}
          inset={6}
        />
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const { options } = descriptors[route.key] ?? { options: {} };
          const key = route.name as keyof typeof ICONS;
          const Icon = ICONS[key] ?? House;
          const label = LABELS[key] ?? options.title ?? route.name;
          const isTrain = route.name === 'train';

          const onPress = () => {
            if (focused) return;
            const href = TAB_HREFS[key] ?? `/(tabs)/${route.name}`;
            router.navigate(href as never);
          };

          if (isTrain) {
            return (
              <TrainButton
                key={route.key}
                onPress={onPress}
                size={layout.trainButtonSize - 8}
                selected={focused}
              />
            );
          }

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
              onPress={onPress}
              style={[styles.item, { borderRadius: radius.full }]}
            >
              <Icon
                size={22}
                color={focused ? colors.primary : colors.textMuted}
                strokeWidth={focused ? 2.4 : 2}
              />
              <Text
                variant="caption"
                color={focused ? colors.textPrimary : colors.textMuted}
                style={[styles.label, focused && styles.selectedLabel]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function TrainButton({
  onPress,
  size,
  selected,
}: {
  onPress: () => void;
  size: number;
  selected: boolean;
}) {
  const { radius } = useTheme();
  const scale = useSharedValue(1);
  const reduceMotion = useReducedMotion();
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Treinar"
      accessibilityState={{ selected }}
      onPressIn={() => {
        if (!reduceMotion) scale.value = withSpring(1.06, glassSpring);
      }}
      onPressOut={() => {
        if (!reduceMotion) scale.value = withSpring(1, glassSpring);
      }}
      onPress={() => {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onPress();
      }}
      style={[styles.item, { borderRadius: radius.full }]}
    >
      <Animated.View
        style={[
          styles.train,
          {
            width: size,
            height: size,
          },
          animatedStyle,
        ]}
      >
        <GlassBackground variant="accent" cornerRadius={radius.full} />
        <View style={styles.trainIcon}>
          <Plus size={28} color="#0C0C0C" strokeWidth={2.6} />
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  position: {
    position: 'absolute',
    zIndex: 2,
    alignItems: 'center',
  },
  dock: {
    width: '100%',
    maxWidth: 520,
    flexDirection: 'row',
    padding: 6,
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.28)',
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  label: {
    marginTop: 2,
    textAlign: 'center',
    fontSize: 11,
    lineHeight: 14,
  },
  selectedLabel: {
    fontWeight: '600',
  },
  train: {
    maxWidth: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trainIcon: {
    zIndex: 1,
  },
});
