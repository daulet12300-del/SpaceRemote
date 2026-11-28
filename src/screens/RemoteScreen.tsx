import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { Key } from '../components/Key';
import { StatusPill, ConnState } from '../components/StatusPill';
import { KeyboardScreen } from './KeyboardScreen';
import { FieldStatus } from '../protocol/remote';
import { KEY } from '../keys';
import { colors, radius, minTouch } from '../theme';

type Props = {
  host: string;
  state: ConnState;
  field: FieldStatus | null;
  press: (code: number) => boolean;
  sendText: (text: string) => boolean;
  onDisconnect: () => void;
};

export function RemoteScreen({ host, state, field, press, sendText, onDisconnect }: Props) {
  const [keyboard, setKeyboard] = useState(false);
  const online = state === 'online';
  const send = (code: number) => {
    if (!online) return;
    press(code);
  };

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <StatusPill state={state} host={host} />
        <Pressable
          onPress={onDisconnect}
          accessibilityRole="button"
          accessibilityLabel="Отключиться от телевизора"
          style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
        >
          <Ionicons name="close" size={22} color={colors.muted} />
        </Pressable>
      </View>

      <View style={styles.tabs}>
        <Pressable
          onPress={() => setKeyboard(false)}
          accessibilityRole="tab"
          accessibilityState={{ selected: !keyboard }}
          style={[styles.tab, !keyboard && styles.tabActive]}
        >
          <Text style={[styles.tabText, !keyboard && styles.tabTextActive]}>Пульт</Text>
        </Pressable>
        <Pressable
          onPress={() => setKeyboard(true)}
          accessibilityRole="tab"
          accessibilityState={{ selected: keyboard }}
          style={[styles.tab, keyboard && styles.tabActive]}
        >
          <Text style={[styles.tabText, keyboard && styles.tabTextActive]}>Клавиатура</Text>
        </Pressable>
      </View>

      {keyboard ? (
        <KeyboardScreen
          enabled={online}
          textReady={!!field}
          field={field}
          press={(code) => (online ? press(code) : false)}
          sendText={(text) => (online ? sendText(text) : false)}
        />
      ) : (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <Animated.View entering={FadeInDown.duration(350)} style={styles.row}>
            <Key icon="power" accent accessibilityLabel="Питание" onPress={() => send(KEY.POWER)} disabled={!online} />
            <Key icon="log-in-outline" accessibilityLabel="Выбор входа" onPress={() => send(KEY.INPUT)} disabled={!online} />
            <Key icon="volume-mute" accessibilityLabel="Выключить звук" onPress={() => send(KEY.MUTE)} disabled={!online} />
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(60).duration(350)} style={styles.row}>
            <Key icon="arrow-back" accessibilityLabel="Назад" onPress={() => send(KEY.BACK)} disabled={!online} />
            <Key icon="home" accessibilityLabel="Домой" onPress={() => send(KEY.HOME)} disabled={!online} />
            <Key icon="menu" accessibilityLabel="Меню" onPress={() => send(KEY.MENU)} disabled={!online} />
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(120).duration(350)} style={styles.dpad}>
            <View style={styles.dpadRow}>
              <View style={styles.dpadGap} />
              <Key icon="chevron-up" accessibilityLabel="Вверх" onPress={() => send(KEY.UP)} disabled={!online} />
              <View style={styles.dpadGap} />
            </View>
            <View style={styles.dpadRow}>
              <Key icon="chevron-back" accessibilityLabel="Влево" onPress={() => send(KEY.LEFT)} disabled={!online} />
              <Key label="OK" accent accessibilityLabel="OK" onPress={() => send(KEY.OK)} disabled={!online} />
              <Key icon="chevron-forward" accessibilityLabel="Вправо" onPress={() => send(KEY.RIGHT)} disabled={!online} />
            </View>
            <View style={styles.dpadRow}>
              <View style={styles.dpadGap} />
              <Key icon="chevron-down" accessibilityLabel="Вниз" onPress={() => send(KEY.DOWN)} disabled={!online} />
              <View style={styles.dpadGap} />
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(180).duration(350)} style={styles.pairRow}>
            <Pair
              title="Громкость"
              up={() => send(KEY.VOL_UP)}
              down={() => send(KEY.VOL_DOWN)}
              disabled={!online}
            />
            <Pair
              title="Канал"
              up={() => send(KEY.CH_UP)}
              down={() => send(KEY.CH_DOWN)}
              disabled={!online}
            />
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(240).duration(350)} style={styles.row}>
            <Key icon="play-back" accessibilityLabel="Назад по перемотке" onPress={() => send(KEY.REWIND)} disabled={!online} />
            <Key icon="play" accessibilityLabel="Воспроизведение или пауза" onPress={() => send(KEY.PLAY_PAUSE)} disabled={!online} />
            <Key icon="play-forward" accessibilityLabel="Перемотка вперёд" onPress={() => send(KEY.FAST_FORWARD)} disabled={!online} />
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(300).duration(350)} style={styles.digits}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
              <View key={d}>
                <Key label={String(d)} accessibilityLabel={`Цифра ${d}`} onPress={() => send(KEY.DIGITS[d])} disabled={!online} />
              </View>
            ))}
            <View style={styles.dpadGap} />
            <Key label="0" accessibilityLabel="Цифра 0" onPress={() => send(KEY.DIGITS[0])} disabled={!online} />
            <View style={styles.dpadGap} />
          </Animated.View>
        </ScrollView>
      )}
    </View>
  );
}

function Pair({ title, up, down, disabled }: { title: string; up: () => void; down: () => void; disabled: boolean }) {
  return (
    <View style={styles.pair} accessibilityLabel={title}>
      <Text style={styles.pairTitle}>{title}</Text>
      <Key icon="add" accessibilityLabel={`${title}: больше`} onPress={up} disabled={disabled} />
      <Key icon="remove" accessibilityLabel={`${title}: меньше`} onPress={down} disabled={disabled} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingTop: 12 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  iconBtn: {
    position: 'absolute',
    right: 16,
    width: minTouch,
    height: minTouch,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabs: {
    flexDirection: 'row',
    alignSelf: 'center',
    marginTop: 14,
    marginBottom: 6,
    padding: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tab: { paddingVertical: 10, paddingHorizontal: 18, borderRadius: radius.pill, minHeight: 44, justifyContent: 'center' },
  tabActive: { backgroundColor: colors.accentDeep },
  tabText: { color: colors.muted, fontSize: 14, fontWeight: '600' },
  tabTextActive: { color: '#FFFFFF' },
  scroll: { paddingTop: 16, paddingBottom: 40, alignItems: 'center' },
  row: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginVertical: 4 },
  dpad: {
    marginVertical: 14,
    padding: 14,
    borderRadius: 140,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  dpadRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  dpadGap: { width: 56, height: 56, margin: 4 },
  pairRow: { flexDirection: 'row', gap: 24, marginVertical: 12, justifyContent: 'center' },
  pair: { alignItems: 'center', gap: 4 },
  pairTitle: { color: colors.muted, fontSize: 13, marginBottom: 2 },
  digits: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', width: 300, marginTop: 12 },
  pressed: { opacity: 0.7 },
});
