import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme';

// Фон: градиент и мерцающие звёзды. Анимация отключается, если в системе включено снижение движения.
export function Starfield({ count = 48 }: { count?: number }) {
  const stars = useMemo(() => {
    const out: { top: number; left: number; size: number; delay: number }[] = [];
    let seed = 42;
    const rnd = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    for (let i = 0; i < count; i++) {
      out.push({ top: rnd() * 100, left: rnd() * 100, size: 1 + Math.floor(rnd() * 2), delay: rnd() * 2000 });
    }
    return out;
  }, [count]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient colors={[colors.bgTop, colors.bgBottom]} style={StyleSheet.absoluteFill} />
      {stars.map((s, i) => (
        <Star key={i} {...s} />
      ))}
    </View>
  );
}

function Star({ top, left, size, delay }: { top: number; left: number; size: number; delay: number }) {
  const opacity = useSharedValue(0.3);
  React.useEffect(() => {
    opacity.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.quad) }),
          withTiming(0.25, { duration: 1800, easing: Easing.inOut(Easing.quad) }),
        ),
        -1,
        false,
      ),
    );
  }, [delay, opacity]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          top: `${top.toFixed(2)}%` as any,
          left: `${left.toFixed(2)}%` as any,
          width: size,
          height: size,
          borderRadius: size,
          backgroundColor: colors.star,
        },
        style,
      ]}
    />
  );
}
