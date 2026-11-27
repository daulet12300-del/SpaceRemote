import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Key } from '../components/Key';
import { KEY } from '../keys';
import { colors } from '../theme';

type Props = {
  press: (code: number) => void;
  onDisconnect: () => void;
};

export function RemoteScreen({ press, onDisconnect }: Props) {
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <View style={styles.row}>
        <Key label="⏻" accent onPress={() => press(KEY.POWER)} />
        <Key label="Вход" onPress={() => press(KEY.INPUT)} />
        <Key label="Тихо" onPress={() => press(KEY.MUTE)} />
      </View>
      <View style={styles.row}>
        <Key label="←" onPress={() => press(KEY.BACK)} />
        <Key label="Дом" onPress={() => press(KEY.HOME)} />
        <Key label="Меню" onPress={() => press(KEY.MENU)} />
      </View>

      <View style={styles.dpad}>
        <View style={styles.row}>
          <Key label="" style={styles.ghost} onPress={() => {}} />
          <Key label="▲" onPress={() => press(KEY.UP)} />
          <Key label="" style={styles.ghost} onPress={() => {}} />
        </View>
        <View style={styles.row}>
          <Key label="◀" onPress={() => press(KEY.LEFT)} />
          <Key label="OK" accent onPress={() => press(KEY.OK)} />
          <Key label="▶" onPress={() => press(KEY.RIGHT)} />
        </View>
        <View style={styles.row}>
          <Key label="" style={styles.ghost} onPress={() => {}} />
          <Key label="▼" onPress={() => press(KEY.DOWN)} />
          <Key label="" style={styles.ghost} onPress={() => {}} />
        </View>
      </View>

      <View style={styles.row}>
        <Key label="Гр+" onPress={() => press(KEY.VOL_UP)} />
        <Key label="Гр−" onPress={() => press(KEY.VOL_DOWN)} />
        <Key label="Кан+" onPress={() => press(KEY.CH_UP)} />
        <Key label="Кан−" onPress={() => press(KEY.CH_DOWN)} />
      </View>

      <View style={styles.row}>
        <Key label="⏪" onPress={() => press(KEY.REWIND)} />
        <Key label="⏯" onPress={() => press(KEY.PLAY_PAUSE)} />
        <Key label="⏩" onPress={() => press(KEY.FAST_FORWARD)} />
        <Key label="Инфо" onPress={() => press(KEY.INFO)} />
      </View>

      <View style={styles.digits}>
        {digits.map((d) => (
          <Key key={d} label={String(d)} onPress={() => press(KEY.DIGITS[d])} />
        ))}
        <Key label="0" onPress={() => press(KEY.DIGITS[0])} />
      </View>

      <Text onPress={onDisconnect} style={styles.disconnect}>
        Отключиться
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, paddingTop: 56, alignItems: 'center' },
  row: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap' },
  dpad: {
    marginVertical: 12,
    padding: 12,
    borderRadius: 120,
    borderWidth: 1,
    borderColor: colors.panelBorder,
    backgroundColor: colors.panel,
  },
  ghost: { backgroundColor: 'transparent', borderColor: 'transparent', shadowOpacity: 0 },
  digits: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', width: 260 },
  disconnect: { color: colors.muted, marginTop: 20, padding: 8 },
});
