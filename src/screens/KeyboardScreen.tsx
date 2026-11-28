import React, { useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View, Pressable } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { KEY, keyCodeForChar } from '../keys';
import { colors, radius, minTouch } from '../theme';

type Props = {
  press: (code: number) => boolean;
};

// Режим ввода: каждая набранная латинская буква или цифра уходит на телевизор как нажатие клавиши.
// Поле ввода всегда очищается, поэтому набор идёт в поле поиска на телевизоре.
export function KeyboardScreen({ press }: Props) {
  const [notice, setNotice] = useState<string | null>(null);
  const inputRef = useRef<TextInput>(null);

  const sendText = (text: string) => {
    let unsupported = false;
    for (const ch of text) {
      const code = keyCodeForChar(ch);
      if (code === null) {
        unsupported = true;
        continue;
      }
      press(code);
    }
    setNotice(unsupported ? 'Кириллица пока не передаётся: используйте латиницу и цифры.' : null);
  };

  return (
    <Animated.View entering={FadeIn.duration(250)} style={styles.wrap}>
      <Text style={styles.title}>Ввод текста</Text>
      <Text style={styles.hint}>
        Откройте поле поиска на телевизоре и печатайте здесь. Работают латинские буквы, цифры, пробел и Enter.
      </Text>
      <TextInput
        ref={inputRef}
        autoFocus
        value=""
        onChangeText={sendText}
        onKeyPress={({ nativeEvent }) => {
          if (nativeEvent.key === 'Backspace') press(KEY.DELETE);
        }}
        onSubmitEditing={() => press(KEY.ENTER)}
        returnKeyType="send"
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        placeholder="Начните печатать"
        placeholderTextColor={colors.muted}
        style={styles.input}
        accessibilityLabel="Поле для ввода текста на телевизоре"
      />
      {notice ? <Text style={styles.notice} accessibilityLiveRegion="polite">{notice}</Text> : null}
      <View style={styles.row}>
        <Pressable
          onPress={() => press(KEY.DELETE)}
          accessibilityRole="button"
          accessibilityLabel="Стереть символ"
          style={({ pressed }) => [styles.action, pressed && styles.pressed]}
        >
          <Ionicons name="backspace-outline" size={22} color={colors.accentSoft} />
          <Text style={styles.actionText}>Стереть</Text>
        </Pressable>
        <Pressable
          onPress={() => press(KEY.ENTER)}
          accessibilityRole="button"
          accessibilityLabel="Отправить Enter"
          style={({ pressed }) => [styles.action, styles.actionAccent, pressed && styles.pressed]}
        >
          <Ionicons name="return-down-back-outline" size={22} color="#FFFFFF" />
          <Text style={[styles.actionText, { color: '#FFFFFF' }]}>Enter</Text>
        </Pressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 24, paddingTop: 16 },
  title: { color: colors.text, fontSize: 22, fontWeight: '700', textAlign: 'center', marginBottom: 8 },
  hint: { color: colors.muted, textAlign: 'center', lineHeight: 20, marginBottom: 20 },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.accent,
    borderWidth: 1,
    borderRadius: radius.md,
    color: colors.text,
    fontSize: 18,
    minHeight: 56,
    paddingHorizontal: 16,
  },
  notice: { color: colors.warning, marginTop: 12, textAlign: 'center', lineHeight: 19 },
  row: { flexDirection: 'row', gap: 12, marginTop: 24 },
  action: {
    flex: 1,
    minHeight: minTouch,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionAccent: { backgroundColor: colors.accentDeep, borderColor: colors.accent },
  actionText: { color: colors.accentSoft, fontSize: 16, fontWeight: '600' },
  pressed: { opacity: 0.8 },
});
