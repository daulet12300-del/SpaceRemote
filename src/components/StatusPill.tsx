import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { colors, radius } from '../theme';

export type ConnState = 'online' | 'connecting' | 'offline';

const LABEL: Record<ConnState, string> = {
  online: 'Подключено',
  connecting: 'Подключаем…',
  offline: 'Нет связи, пробуем снова',
};

const DOT: Record<ConnState, string> = {
  online: colors.success,
  connecting: colors.warning,
  offline: colors.danger,
};

export function StatusPill({ state, host }: { state: ConnState; host: string }) {
  const pulse = useSharedValue(1);
  useEffect(() => {
    pulse.value = state === 'online'
      ? 1
      : withRepeat(withTiming(0.3, { duration: 700 }), -1, true);
  }, [state, pulse]);
  const dot = useAnimatedStyle(() => ({ opacity: pulse.value }));

  return (
    <View style={styles.pill} accessibilityLiveRegion="polite" accessibilityLabel={`${LABEL[state]}, ${host}`}>
      <Animated.View style={[styles.dot, { backgroundColor: DOT[state] }, dot]} />
      <Text style={styles.text}>{LABEL[state]}</Text>
      {host ? <Text style={styles.host}>{host}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  text: { color: colors.text, fontSize: 13, fontWeight: '600' },
  host: { color: colors.muted, fontSize: 12, marginLeft: 8 },
});
