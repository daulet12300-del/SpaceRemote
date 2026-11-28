import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, radius, minTouch } from '../theme';

type Props = {
  initialHost: string;
  busy: boolean;
  error: string | null;
  onConnect: (host: string) => void;
  onForget: () => void;
};

export function ConnectScreen({ initialHost, busy, error, onConnect, onForget }: Props) {
  const [host, setHost] = useState(initialHost);
  return (
    <View style={styles.wrap}>
      <Animated.Text entering={FadeInDown.duration(500)} style={styles.title}>
        SpaceRemote
      </Animated.Text>
      <Animated.Text entering={FadeInDown.delay(80).duration(500)} style={styles.hint}>
        Телевизор и телефон должны быть в одной Wi-Fi сети. IP находится в настройках телевизора: Сеть.
      </Animated.Text>
      <Animated.View entering={FadeInDown.delay(160).duration(500)}>
        <TextInput
          style={styles.input}
          value={host}
          onChangeText={setHost}
          placeholder="192.168.1.50"
          placeholderTextColor={colors.muted}
          keyboardType="numbers-and-punctuation"
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel="IP адрес телевизора"
        />
      </Animated.View>
      <Animated.View entering={FadeInDown.delay(240).duration(500)}>
        <Pressable
          onPress={() => onConnect(host.trim())}
          disabled={busy || !host.trim()}
          accessibilityRole="button"
          accessibilityLabel="Подключить телевизор"
          style={({ pressed }) => [styles.buttonWrap, (busy || !host.trim()) && styles.disabled, pressed && styles.pressed]}
        >
          <LinearGradient colors={[colors.accent, colors.accentDeep]} style={styles.button}>
            {busy ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>Подключить</Text>}
          </LinearGradient>
        </Pressable>
      </Animated.View>
      {error ? (
        <Animated.Text entering={FadeIn} style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Animated.Text>
      ) : null}
      <Pressable onPress={onForget} style={styles.link} accessibilityRole="button" accessibilityLabel="Забыть сопряжение">
        <Text style={styles.linkText}>Забыть сопряжение</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'center', paddingHorizontal: 28 },
  title: { color: colors.text, fontSize: 34, fontWeight: '700', textAlign: 'center', marginBottom: 12, letterSpacing: 0.5 },
  hint: { color: colors.muted, textAlign: 'center', marginBottom: 28, lineHeight: 21 },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    color: colors.text,
    fontSize: 18,
    minHeight: minTouch,
    paddingHorizontal: 16,
    textAlign: 'center',
  },
  buttonWrap: { marginTop: 16, borderRadius: radius.md, overflow: 'hidden' },
  button: { minHeight: minTouch, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.45 },
  buttonText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  error: { color: colors.danger, marginTop: 18, textAlign: 'center', lineHeight: 20 },
  link: { marginTop: 28, alignItems: 'center', minHeight: 44, justifyContent: 'center' },
  linkText: { color: colors.muted, fontSize: 15 },
});
