import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors } from '../theme';

type Props = {
  initialHost: string;
  ready: boolean;
  busy: boolean;
  error: string | null;
  onConnect: (host: string) => void;
  onForget: () => void;
};

export function ConnectScreen({ initialHost, ready, busy, error, onConnect, onForget }: Props) {
  const [host, setHost] = useState(initialHost);
  // Сохранённый IP приходит асинхронно, поэтому подставляем его, когда он загрузился.
  useEffect(() => {
    if (initialHost && !host) setHost(initialHost);
  }, [initialHost]);
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>SpaceRemote</Text>
      <Text style={styles.hint}>
        Телевизор и телефон должны быть в одной Wi-Fi сети. Введите IP телевизора (Настройки → Сеть).
      </Text>
      <TextInput
        style={styles.input}
        value={host}
        onChangeText={setHost}
        placeholder="192.168.1.50"
        placeholderTextColor={colors.muted}
        keyboardType="numbers-and-punctuation"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Pressable
        style={[styles.button, busy && styles.disabled]}
        disabled={busy || !ready || !host.trim()}
        onPress={() => onConnect(host.trim())}
      >
        {busy ? (
          <ActivityIndicator color={colors.text} />
        ) : (
          <Text style={styles.buttonText}>{ready ? 'Подключить' : 'Готовим ключи…'}</Text>
        )}
      </Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Pressable onPress={onForget} style={styles.link}>
        <Text style={styles.linkText}>Забыть сопряжение</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'center', padding: 24 },
  title: { color: colors.text, fontSize: 30, fontWeight: '700', textAlign: 'center', marginBottom: 12 },
  hint: { color: colors.muted, textAlign: 'center', marginBottom: 24, lineHeight: 20 },
  input: {
    backgroundColor: colors.panel,
    borderColor: colors.panelBorder,
    borderWidth: 1,
    borderRadius: 14,
    color: colors.text,
    fontSize: 18,
    padding: 14,
    textAlign: 'center',
  },
  button: {
    marginTop: 16,
    backgroundColor: colors.accent,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
  },
  disabled: { opacity: 0.5 },
  buttonText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  error: { color: colors.danger, marginTop: 16, textAlign: 'center' },
  link: { marginTop: 24, alignItems: 'center' },
  linkText: { color: colors.muted },
});
