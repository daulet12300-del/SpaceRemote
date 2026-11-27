import React from 'react';
import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { colors } from '../theme';

type Props = {
  label: string;
  onPress: () => void;
  style?: ViewStyle;
  accent?: boolean;
};

export function Key({ label, onPress, style, accent }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.key,
        accent && styles.accent,
        pressed && styles.pressed,
        style,
      ]}
    >
      <Text style={[styles.label, accent && styles.accentText]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  key: {
    minWidth: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.key,
    borderWidth: 1,
    borderColor: colors.panelBorder,
    margin: 4,
    paddingHorizontal: 10,
    shadowColor: colors.accent,
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  accent: {
    borderColor: colors.accent,
  },
  pressed: {
    backgroundColor: colors.keyPressed,
    transform: [{ scale: 0.96 }],
  },
  label: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  accentText: {
    color: colors.accentSoft,
  },
});
