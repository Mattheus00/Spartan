import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../providers/ThemeProvider';
import { glassSpring } from '../../theme/motion';
import { GlassBackground } from './GlassBackground';
import { Text } from './Text';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  style?: ViewStyle;
  haptic?: boolean;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Button({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  fullWidth = true,
  leftIcon,
  rightIcon,
  style,
  haptic = true,
}: ButtonProps) {
  const { colors, layout, fonts } = useTheme();
  const scale = useSharedValue(1);
  const reduceMotion = useReducedMotion();
  const isDisabled = disabled || loading;
  const cornerRadius = style?.borderRadius ?? layout.buttonHeight / 2;
  const textColor = {
    primary: '#0C0C0C',
    secondary: colors.textPrimary,
    ghost: colors.textPrimary,
    danger: '#FFFFFF',
  }[variant];

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={loading ? 'Carregando' : undefined}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPressIn={() => {
        if (!reduceMotion) scale.value = withSpring(1.025, glassSpring);
      }}
      onPressOut={() => {
        if (!reduceMotion) scale.value = withSpring(1, glassSpring);
      }}
      onPress={() => {
        if (haptic) {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        onPress?.();
      }}
      style={[
        styles.base,
        {
          backgroundColor: variant === 'danger' ? colors.error : undefined,
          borderRadius: cornerRadius,
          height: layout.buttonHeight,
          opacity: isDisabled ? 0.5 : 1,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
          paddingHorizontal: fullWidth ? 20 : 18,
        },
        animatedStyle,
        style,
      ]}
    >
      {variant !== 'danger' ? (
        <GlassBackground
          cornerRadius={cornerRadius}
          variant={variant === 'primary' ? 'accent' : variant === 'ghost' ? 'clear' : 'surface'}
        />
      ) : null}
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <View style={styles.content}>
          {leftIcon}
          <Text
            style={{
              color: textColor,
              fontFamily: fonts.interSemiBold,
              fontSize: 16,
            }}
          >
            {label}
          </Text>
          {rightIcon}
        </View>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
