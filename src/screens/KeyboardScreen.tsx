import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';
import { OnScreenKeyboard } from '../components/OnScreenKeyboard';
import { FieldStatus } from '../protocol/remote';
import { KEY, keyCodeForChar } from '../keys';
import { loadHistory, pushHistory } from '../storage';
import { GRID_CHARS, Pos, buildGrid, findChar, pathTo } from '../keyboard/gridTyper';
import { colors, radius, minTouch } from '../theme';

type Props = {
  enabled: boolean;
  textReady: boolean;
  field: FieldStatus | null;
  press: (code: number) => boolean;
  sendText: (text: string) => boolean;
};

type Mode = 'screen' | 'dictate' | 'grid';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function KeyboardScreen({ enabled, textReady, field, press, sendText }: Props) {
  const [mode, setMode] = useState<Mode>('screen');
  const [notice, setNotice] = useState<string | null>(null);
  const [dictation, setDictation] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [gridLang, setGridLang] = useState<'ru' | 'en'>('en');
  const [cols, setCols] = useState(7);
  const [gridText, setGridText] = useState('');
  const [typing, setTyping] = useState(false);
  const cursor = useRef<Pos>({ r: 0, c: 0 });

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
      // Поле не обнаружено, но телевизор мог его не сообщить: пробуем отправить текстом.
      sendText(ch);
      setNotice('ТВ не сообщил о поле ввода. Если ничего не печатается, откройте вкладку «Сетка ТВ».');
      return;
    }
    press(code);
    setNotice(null);
  };

  const sendPhrase = async (text: string) => {
    if (!enabled || !text) return;
    const ok = textReady ? sendText(text) : (sendAsKeys(text) || sendText(text));
    if (ok) {
      setDictation('');
      setHistory(await pushHistory(text));
      setNotice(null);
    } else {
      setNotice('Не удалось отправить. Для YouTube используйте вкладку «Сетка ТВ».');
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

  // Печать по сетке: курсор на ТВ должен стоять на первой клавише (а, a).
  const typeOnGrid = async () => {
    const grid = buildGrid(GRID_CHARS[gridLang], cols);
    setTyping(true);
    let skipped = 0;
    for (const ch of gridText) {
      const target = findChar(grid, ch);
      if (!target) {
        skipped++;
        continue;
      }
      const { keys, end } = pathTo(grid, cursor.current, target);
      for (const k of keys) {
        if (!press(k)) {
          setTyping(false);
          setNotice('Связь потеряна, печать остановлена.');
          return;
        }
        await sleep(90);
      }
      cursor.current = end;
    }
    setTyping(false);
    setGridText('');
    setNotice(skipped ? `Пропущено символов, которых нет в сетке: ${skipped}.` : null);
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
        <Pressable
          onPress={() => setMode('grid')}
          accessibilityRole="tab"
          accessibilityState={{ selected: mode === 'grid' }}
          style={[styles.mode, mode === 'grid' && styles.modeActive]}
        >
          <Text style={[styles.modeText, mode === 'grid' && styles.modeTextActive]}>Сетка ТВ</Text>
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
      ) : mode === 'grid' ? (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.dictate}>
          <Text style={styles.hint}>
            Для YouTube и других приложений со своей клавиатурой на экране. Поставьте курсор на ТВ на первую клавишу (а или a), задайте число букв в строке и нажмите «Напечатать». Приложение само пройдёт стрелками и нажмёт OK.
          </Text>
          <View style={styles.row}>
            {(['en', 'ru'] as const).map((l) => (
              <Pressable
                key={l}
                onPress={() => setGridLang(l)}
                accessibilityRole="button"
                accessibilityLabel={l === 'en' ? 'Сетка English' : 'Сетка русская'}
                style={[styles.action, gridLang === l && styles.actionAccent]}
              >
                <Text style={[styles.actionText, gridLang === l && { color: '#FFFFFF' }]}>{l === 'en' ? 'English' : 'Русская'}</Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.row}>
            <Pressable onPress={() => setCols((c) => Math.max(3, c - 1))} accessibilityRole="button" accessibilityLabel="Меньше букв в строке" style={styles.action}>
              <Ionicons name="remove" size={20} color={colors.accentSoft} />
            </Pressable>
            <View style={[styles.action, { flex: 2 }]}>
              <Text style={styles.actionText}>Букв в строке: {cols}</Text>
            </View>
            <Pressable onPress={() => setCols((c) => Math.min(14, c + 1))} accessibilityRole="button" accessibilityLabel="Больше букв в строке" style={styles.action}>
              <Ionicons name="add" size={20} color={colors.accentSoft} />
            </Pressable>
          </View>
          <TextInput
            value={gridText}
            onChangeText={setGridText}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="Что напечатать"
            placeholderTextColor={colors.muted}
            style={[styles.input, { minHeight: 56, marginTop: 14 }]}
            accessibilityLabel="Текст для печати по сетке"
          />
          <View style={styles.row}>
            <Pressable
              onPress={() => { cursor.current = { r: 0, c: 0 }; setNotice('Курсор считается на первой клавише.'); }}
              accessibilityRole="button"
              accessibilityLabel="Курсор на первой клавише"
              style={styles.action}
            >
              <Text style={styles.actionText}>Курсор в начале</Text>
            </Pressable>
            <Pressable
              onPress={typeOnGrid}
              disabled={!enabled || typing || !gridText}
              accessibilityRole="button"
              accessibilityLabel="Напечатать на телевизоре"
              style={[styles.action, styles.actionAccent, (!enabled || typing || !gridText) && styles.disabled]}
            >
              <Text style={[styles.actionText, { color: '#FFFFFF' }]}>{typing ? 'Печатаю…' : 'Напечатать'}</Text>
            </Pressable>
          </View>
        </ScrollView>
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
