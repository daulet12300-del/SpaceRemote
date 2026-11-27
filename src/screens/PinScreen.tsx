import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors } from '../theme';

type Props = {
  onSubmit: (pin: string) => void;
  onCancel: () => void;
};

export function PinScreen({ onSubmit, onCancel }: Props) {
  const [pin, setPin] = useState('');
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Код на телевизоре</Text>
      <Text style={styles.hint}>Введите 6 символов, которые показывает телевизор.</Text>
      <TextInput
        style={styles.input}
        value={pin}
        onChangeText={(t) => setPin(t.toUpperCase().slice(0, 6))}
        maxLength={6}
        autoCapitalize="characters"
        autoCorrect={false}
        keyboardType="default"
        placeholder="A1B2C3"
        placeholderTextColor={colors.muted}
      />
      <Pressable style={styles.button} onPress={() => onSubmit(pin)} disabled={pin.length !== 6}>
        <Text style={styles.buttonText}>Связать</Text>
      </Pressable>
      <Pressable onPress={onCancel} style={styles.link}>
        <Text style={styles.linkText}>Отмена</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'center', padding: 24 },
  title: { color: colors.text, fontSize: 24, fontWeight: '700', textAlign: 'center', marginBottom: 8 },
  hint: { color: colors.muted, textAlign: 'center', marginBottom: 24 },
  input: {
    backgroundColor: colors.panel,
    borderColor: colors.accent,
    borderWidth: 1,
    borderRadius: 14,
    color: colors.text,
    fontSize: 26,
    letterSpacing: 8,
    padding: 14,
    textAlign: 'center',
  },
  button: { marginTop: 16, backgroundColor: colors.accent, borderRadius: 14, padding: 16, alignItems: 'center' },
  buttonText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  link: { marginTop: 24, alignItems: 'center' },
  linkText: { color: colors.muted },
});
