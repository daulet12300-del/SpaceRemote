import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, radius, minTouch } from '../theme';

type Props = {
  onSubmit: (pin: string) => void;
  onCancel: () => void;
};

export function PinScreen({ onSubmit, onCancel }: Props) {
  const [pin, setPin] = useState('');
  return (
    <View style={styles.wrap}>
      <Animated.Text entering={FadeInDown.duration(450)} style={styles.title}>
        Код на телевизоре
      </Animated.Text>
      <Animated.Text entering={FadeInDown.delay(80).duration(450)} style={styles.hint}>
        Введите 6 символов, которые показывает телевизор.
      </Animated.Text>
      <Animated.View entering={FadeInDown.delay(160).duration(450)}>
        <TextInput
          style={styles.input}
          value={pin}
          onChangeText={(t) => setPin(t.toUpperCase().slice(0, 6))}
          maxLength={6}
          autoCapitalize="characters"
          autoCorrect={false}
          placeholder="A1B2C3"
          placeholderTextColor={colors.muted}
          accessibilityLabel="Код с экрана телевизора"
        />
      </Animated.View>
      <Pressable
        onPress={() => onSubmit(pin)}
        disabled={pin.length !== 6}
        accessibilityRole="button"
        accessibilityLabel="Связать с телевизором"
        style={({ pressed }) => [styles.buttonWrap, pin.length !== 6 && styles.disabled, pressed && styles.pressed]}
      >
        <LinearGradient colors={[colors.accent, colors.accentDeep]} style={styles.button}>
          <Text style={styles.buttonText}>Связать</Text>
        </LinearGradient>
      </Pressable>
      <Pressable onPress={onCancel} style={styles.link} accessibilityRole="button" accessibilityLabel="Отменить">
        <Text style={styles.linkText}>Отмена</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'center', paddingHorizontal: 28 },
  title: { color: colors.text, fontSize: 26, fontWeight: '700', textAlign: 'center', marginBottom: 8 },
  hint: { color: colors.muted, textAlign: 'center', marginBottom: 28, lineHeight: 21 },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.accent,
    borderWidth: 1,
    borderRadius: radius.md,
    color: colors.text,
    fontSize: 26,
    letterSpacing: 8,
    minHeight: 64,
    textAlign: 'center',
  },
  buttonWrap: { marginTop: 16, borderRadius: radius.md, overflow: 'hidden' },
  button: { minHeight: minTouch, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  buttonText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.45 },
  link: { marginTop: 24, alignItems: 'center', minHeight: 44, justifyContent: 'center' },
  linkText: { color: colors.muted, fontSize: 15 },
});
