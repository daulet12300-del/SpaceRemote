import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';
import { OnScreenKeyboard } from '../components/OnScreenKeyboard';
import { FieldStatus } from '../protocol/remote';
import { KEY, keyCodeForChar } from '../keys';
import { loadHistory, pushHistory } from '../storage';
import { colors, radius, minTouch } from '../theme';

type Props = {
  enabled: boolean;
  textReady: boolean;
  field: FieldStatus | null;
  press: (code: number) => boolean;
  sendText: (text: string) => boolean;
};

type Mode = 'screen' | 'dictate';

export function KeyboardScreen({ enabled, textReady, field, press, sendText }: Props) {
  const [mode, setMode] = useState<Mode>('screen');
  const [notice, setNotice] = useState<string | null>(null);
  const [dictation, setDictation] = useState('');
  const [history, setHistory] = useState<string[]>([]);

  useEffect(() => {
    loadHistory().then(setHistory).catch(() => {});
  }, []);

  // Один символ: текстом, если на ТВ открыто поле; иначе латиница как клавиши.
  const typeChar = (ch: string) => {
    if (!enabled) return;
    if (textReady) {
      sendText(ch);
      setNotice(null);
      return;
    }
    const code = keyCodeForChar(ch);
    if (code === null) {
      setNotice('Откройте поле ввода на телевизоре, и символы появятся там.');
      return;
    }
    press(code);
    setNotice(null);
  };

  const sendPhrase = async (text: string) => {
    if (!enabled || !text) return;
    const ok = textReady ? sendText(text) : sendAsKeys(text);
    if (ok) {
      setDictation('');
      setHistory(await pushHistory(text));
      setNotice(null);
    } else {
      setNotice('Откройте поле ввода на телевизоре, например поиск.');
    }
  };

  const sendAsKeys = (text: string): boolean => {
    let sent = false;
    for (const ch of text) {
      const code = keyCodeForChar(ch);
      if (code !== null) {
        press(code);
        sent = true;
      }
    }
    return sent;
  };

  const pasteFromClipboard = async () => {
    const text = await Clipboard.getStringAsync();
    if (!text) {
      setNotice('В буфере обмена пусто.');
      return;
    }
    setDictation(text);
    setNotice(null);
  };

  return (
    <Animated.View entering={FadeIn.duration(200)} style={styles.wrap}>
      <View style={styles.fieldCard} accessibilityLiveRegion="polite">
        <Ionicons name={textReady ? 'checkmark-circle' : 'ellipse-outline'} size={18} color={textReady ? colors.success : colors.muted} />
        <Text style={styles.fieldText} numberOfLines={1}>
          {textReady
            ? `На ТВ открыто поле${field?.label ? `: ${field.label}` : ''}`
            : 'На ТВ поле не выбрано. Откройте поиск на телевизоре.'}
        </Text>
      </View>

      <View style={styles.modes}>
        <Pressable
          onPress={() => setMode('screen')}
          accessibilityRole="tab"
          accessibilityState={{ selected: mode === 'screen' }}
          style={[styles.mode, mode === 'screen' && styles.modeActive]}
        >
          <Text style={[styles.modeText, mode === 'screen' && styles.modeTextActive]}>Экранная</Text>
        </Pressable>
        <Pressable
          onPress={() => setMode('dictate')}
          accessibilityRole="tab"
          accessibilityState={{ selected: mode === 'dictate' }}
          style={[styles.mode, mode === 'dictate' && styles.modeActive]}
        >
          <Text style={[styles.modeText, mode === 'dictate' && styles.modeTextActive]}>Диктовка</Text>
        </Pressable>
      </View>

      {notice ? (
        <Text style={styles.notice} accessibilityLiveRegion="polite">
          {notice}
        </Text>
      ) : null}

      {mode === 'screen' ? (
        <OnScreenKeyboard
          enabled={enabled}
          onChar={typeChar}
          onDelete={() => enabled && press(KEY.DELETE)}
          onEnter={() => enabled && press(KEY.ENTER)}
          onSpace={() => typeChar(' ')}
        />
      ) : (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.dictate}>
          <Text style={styles.hint}>
            Диктуйте с клавиатуры iPhone (значок микрофона) или печатайте. Фраза уйдёт на телевизор целиком.
          </Text>
          <TextInput
            value={dictation}
            onChangeText={setDictation}
            multiline
            placeholder="Что найти или ввести"
            placeholderTextColor={colors.muted}
            style={styles.input}
            accessibilityLabel="Текст для отправки на телевизор"
          />
          <View style={styles.row}>
            <Pressable
              onPress={pasteFromClipboard}
              accessibilityRole="button"
              accessibilityLabel="Вставить из буфера обмена"
              style={({ pressed }) => [styles.action, pressed && styles.pressed]}
            >
              <Ionicons name="clipboard-outline" size={20} color={colors.accentSoft} />
              <Text style={styles.actionText}>Из буфера</Text>
            </Pressable>
            <Pressable
              onPress={() => sendPhrase(dictation.trim())}
              disabled={!enabled || !dictation.trim()}
              accessibilityRole="button"
              accessibilityLabel="Отправить на телевизор"
              style={({ pressed }) => [styles.action, styles.actionAccent, (!enabled || !dictation.trim()) && styles.disabled, pressed && styles.pressed]}
            >
              <Ionicons name="paper-plane-outline" size={20} color="#FFFFFF" />
              <Text style={[styles.actionText, { color: '#FFFFFF' }]}>Отправить</Text>
            </Pressable>
          </View>

          {history.length ? (
            <View style={styles.history}>
              <Text style={styles.historyTitle}>Недавнее</Text>
              {history.map((h) => (
                <Pressable
                  key={h}
                  onPress={() => sendPhrase(h)}
                  disabled={!enabled}
                  accessibilityRole="button"
                  accessibilityLabel={`Отправить ещё раз: ${h}`}
                  style={({ pressed }) => [styles.historyItem, pressed && styles.pressed]}
                >
                  <Ionicons name="time-outline" size={16} color={colors.muted} />
                  <Text style={styles.historyText} numberOfLines={1}>{h}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
        </ScrollView>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 14, paddingTop: 6 },
  fieldCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
  },
  fieldText: { color: colors.text, fontSize: 14, flex: 1 },
  modes: {
    flexDirection: 'row',
    alignSelf: 'center',
    padding: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
  },
  mode: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: radius.pill, minHeight: 40, justifyContent: 'center' },
  modeActive: { backgroundColor: colors.accentDeep },
  modeText: { color: colors.muted, fontSize: 14, fontWeight: '600' },
  modeTextActive: { color: '#FFFFFF' },
  notice: { color: colors.warning, textAlign: 'center', marginBottom: 8, lineHeight: 19 },
  dictate: { paddingBottom: 40 },
  hint: { color: colors.muted, lineHeight: 20, marginBottom: 12 },
  input: {
    minHeight: 110,
    backgroundColor: colors.surface,
    borderColor: colors.accent,
    borderWidth: 1,
    borderRadius: radius.md,
    color: colors.text,
    fontSize: 18,
    padding: 14,
    textAlignVertical: 'top',
  },
  row: { flexDirection: 'row', gap: 12, marginTop: 14 },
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
  history: { marginTop: 22 },
  historyTitle: { color: colors.muted, fontSize: 13, marginBottom: 8 },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 44,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  historyText: { color: colors.text, fontSize: 15, flex: 1 },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.4 },
});
