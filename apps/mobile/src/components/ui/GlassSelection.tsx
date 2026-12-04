import React, { useEffect } from 'react';
import { I18nManager, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { glassSpring } from '../../theme/motion';
import { GlassBackground } from './GlassBackground';

type GlassSelectionProps = {
  index: number;
  count: number;
  inset: number;
};

export function GlassSelection({ index, count, inset }: GlassSelectionProps) {
  const width = useSharedValue(0);
  const position = useSharedValue(index);
  const direction = I18nManager.isRTL ? -1 : 1;

  useEffect(() => {
    position.value = withSpring(index, glassSpring);
  }, [index, position]);

  const selectionStyle = useAnimatedStyle(() => ({
    opacity: width.value > 0 ? 1 : 0,
    transform: [
      { translateX: (width.value / count) * position.value * direction },
    ],
  }));

  return (
    <View
      pointerEvents="none"
      onLayout={({ nativeEvent }) => {
        width.value = nativeEvent.layout.width;
      }}
      style={{
        position: 'absolute',
        top: inset,
        bottom: inset,
        start: inset,
        end: inset,
      }}
    >
      <Animated.View
        style={[{ width: `${100 / count}%`, flex: 1 }, selectionStyle]}
      >
        <GlassBackground variant="lens" cornerRadius={999} inset={1} />
      </Animated.View>
    </View>
  );
}
