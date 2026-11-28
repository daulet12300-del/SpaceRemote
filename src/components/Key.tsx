import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { colors, minTouch } from '../theme';

type Props = {
  label?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  accent?: boolean;
  disabled?: boolean;
  wide?: boolean;
  style?: ViewStyle;
  accessibilityLabel: string;
};

// Кнопка с пружинным нажатием, тактильным откликом и градиентом.
export function Key({ label, icon, onPress, accent, disabled, wide, style, accessibilityLabel }: Props) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handleIn = () => {
    scale.value = withSpring(0.94, { damping: 14, stiffness: 300 });
  };
  const handleOut = () => {
    scale.value = withSpring(1, { damping: 12, stiffness: 220 });
  };
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onPress();
  };

  const topColor = accent ? colors.accent : colors.keyTop;
  const bottomColor = accent ? colors.accentDeep : colors.keyBottom;

  return (
    <Animated.View style={[animated, wide && styles.wideWrap, style, disabled && styles.disabled]}>
      <Pressable
        onPressIn={handleIn}
        onPressOut={handleOut}
        onPress={disabled ? undefined : handlePress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled: !!disabled }}
        style={[styles.touch, wide && styles.wide]}
      >
        <LinearGradient colors={[topColor, bottomColor]} style={[styles.face, wide && styles.faceWide]}>
          {icon ? (
            <Ionicons name={icon} size={22} color={accent ? '#FFFFFF' : colors.accentSoft} />
          ) : (
            <Text style={[styles.label, accent && styles.labelAccent]}>{label}</Text>
          )}
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  touch: {
    minWidth: minTouch,
    minHeight: minTouch,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wide: { width: 96 },
  wideWrap: { width: 96 },
  face: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.accent,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  faceWide: { width: 96, borderRadius: 28 },
  label: { color: colors.text, fontSize: 15, fontWeight: '600' },
  labelAccent: { color: '#FFFFFF' },
  disabled: { opacity: 0.4 },
});
