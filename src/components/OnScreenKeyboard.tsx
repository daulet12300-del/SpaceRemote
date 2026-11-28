import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { LAYOUTS, Lang } from '../keyboard/layouts';
import { colors, radius } from '../theme';

type Props = {
  onChar: (ch: string) => void;
  onDelete: () => void;
  onEnter: () => void;
  onSpace: () => void;
  enabled: boolean;
};

// Экранная клавиатура с раскладками RU и EN, регистром и символами. Над клавишей показывается подсказка.
export function OnScreenKeyboard({ onChar, onDelete, onEnter, onSpace, enabled }: Props) {
  const [lang, setLang] = useState<Lang>('ru');
  const [shift, setShift] = useState(false);
  const [symbols, setSymbols] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const layout = LAYOUTS[lang];
  const rows = symbols ? layout.symbols : layout.letters;

  const tap = (ch: string) => {
    if (!enabled) return;
    Haptics.selectionAsync().catch(() => {});
    setPreview(ch);
    setTimeout(() => setPreview(null), 350);
    const out = !symbols && shift ? ch.toUpperCase() : ch;
    onChar(out);
    if (shift && !symbols) setShift(false);
  };

  return (
    <View style={styles.wrap}>
      {preview ? (
        <Animated.Text entering={FadeIn.duration(90)} exiting={FadeOut.duration(120)} style={styles.preview}>
          {preview}
        </Animated.Text>
      ) : (
        <View style={styles.previewSpacer} />
      )}
      {rows.map((row, i) => (
        <View key={i} style={styles.row}>
          {i === rows.length - 1 && !symbols ? (
            <KeyBtn wide icon={shift ? 'arrow-up' : 'arrow-up-outline'} label="Регистр" onPress={() => setShift((s) => !s)} active={shift} enabled={enabled} />
          ) : null}
          {row.map((ch) => (
            <View key={ch} style={styles.keyWrap}>
              <KeyBtn label={!symbols && shift ? ch.toUpperCase() : ch} onPress={() => tap(ch)} enabled={enabled} />
            </View>
          ))}
          {i === rows.length - 1 ? (
            <KeyBtn wide icon="backspace-outline" label="Стереть" onPress={onDelete} enabled={enabled} />
          ) : null}
        </View>
      ))}
      <View style={styles.row}>
        <KeyBtn wide label={symbols ? 'АБВ' : '?123'} onPress={() => setSymbols((s) => !s)} enabled={enabled} />
        <KeyBtn wide label={lang === 'ru' ? 'EN' : 'РУ'} onPress={() => setLang((l) => (l === 'ru' ? 'en' : 'ru'))} enabled={enabled} />
        <KeyBtn space label="Пробел" onPress={onSpace} enabled={enabled} />
        <KeyBtn wide accent icon="return-down-back-outline" label="Enter" onPress={onEnter} enabled={enabled} />
      </View>
    </View>
  );
}

function KeyBtn({
  label,
  icon,
  onPress,
  enabled,
  wide,
  space,
  accent,
  active,
}: {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  enabled: boolean;
  wide?: boolean;
  space?: boolean;
  accent?: boolean;
  active?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!enabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.key,
        wide && styles.keyWide,
        space && styles.keySpace,
        accent && styles.keyAccent,
        active && styles.keyActive,
        pressed && styles.pressed,
        !enabled && styles.disabled,
      ]}
    >
      {icon ? (
        <Ionicons name={icon} size={18} color={accent ? '#FFFFFF' : colors.accentSoft} />
      ) : (
        <Text style={[styles.keyText, accent && { color: '#FFFFFF' }]} numberOfLines={1}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 6, paddingBottom: 8 },
  preview: {
    alignSelf: 'center',
    minHeight: 40,
    color: colors.text,
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 4,
  },
  previewSpacer: { height: 44 },
  row: { flexDirection: 'row', justifyContent: 'center', marginBottom: 6, gap: 5 },
  keyWrap: { flex: 1, maxWidth: 40 },
  key: {
    flex: 1,
    maxWidth: 40,
    height: 46,
    borderRadius: radius.sm,
    backgroundColor: colors.keyBottom,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyWide: { flex: 1.4, maxWidth: 62 },
  keySpace: { flex: 4, maxWidth: 200 },
  keyAccent: { backgroundColor: colors.accentDeep, borderColor: colors.accent },
  keyActive: { borderColor: colors.accent, backgroundColor: colors.keyTop },
  keyText: { color: colors.text, fontSize: 17, fontWeight: '600' },
  pressed: { opacity: 0.7, transform: [{ scale: 0.96 }] },
  disabled: { opacity: 0.4 },
});
