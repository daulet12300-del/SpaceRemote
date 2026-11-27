import React, { useEffect, useRef, useState } from 'react';
import { SafeAreaView, StatusBar, StyleSheet, View } from 'react-native';
import { Starfield } from './src/components/Starfield';
import { ConnectScreen } from './src/screens/ConnectScreen';
import { PinScreen } from './src/screens/PinScreen';
import { RemoteScreen } from './src/screens/RemoteScreen';
import { pairTelevision } from './src/protocol/pairing';
import { RemoteSession } from './src/protocol/remote';
import { Credentials } from './src/protocol/cert';
import { colors } from './src/theme';
import {
  forgetPairing,
  isPaired,
  loadHost,
  loadOrCreateCredentials,
  markPaired,
  saveHost,
} from './src/storage';

type Screen = 'connect' | 'pin' | 'remote';

export default function App() {
  const [screen, setScreen] = useState<Screen>('connect');
  const [creds, setCreds] = useState<Credentials | null>(null);
  const [host, setHost] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const session = useRef<RemoteSession | null>(null);
  const pinResolver = useRef<((pin: string) => void) | null>(null);

  useEffect(() => {
    (async () => {
      const c = await loadOrCreateCredentials();
      setCreds(c);
      setHost(await loadHost());
    })().catch((e) => setError(`Не удалось создать ключи: ${e?.message ?? e}`));
    return () => session.current?.close();
  }, []);

  const openRemote = async (target: string, c: Credentials) => {
    session.current?.close();
    session.current = await RemoteSession.connect(target, c, () => {
      setError('Соединение с телевизором потеряно');
      setScreen('connect');
    });
    setScreen('remote');
  };

  const handleConnect = async (target: string) => {
    if (!creds) {
      setError('Ключи ещё создаются, подождите немного.');
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await saveHost(target);
      setHost(target);
      if (!(await isPaired(target))) {
        // Сопряжение: ждём, пока пользователь введёт PIN с экрана телевизора
        await pairTelevision(target, creds, () => new Promise<string>((resolve) => {
          pinResolver.current = resolve;
          setScreen('pin');
        }));
        await markPaired(target);
      }
      await openRemote(target, creds);
    } catch (e: any) {
      setError(e?.message ?? String(e));
      setScreen('connect');
    } finally {
      setBusy(false);
    }
  };

  const handleForget = async () => {
    session.current?.close();
    await forgetPairing();
    setCreds(await loadOrCreateCredentials());
    setError('Сопряжение сброшено. Подключитесь заново.');
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <Starfield />
      <SafeAreaView style={styles.safe}>
        {screen === 'connect' && (
          <ConnectScreen
            initialHost={host}
            ready={creds !== null}
            busy={busy}
            error={error}
            onConnect={handleConnect}
            onForget={handleForget}
          />
        )}
        {screen === 'pin' && (
          <PinScreen
            onSubmit={(pin) => {
              pinResolver.current?.(pin);
              pinResolver.current = null;
            }}
            onCancel={() => {
              pinResolver.current = null;
              setError(null);
              setScreen('connect');
            }}
          />
        )}
        {screen === 'remote' && (
          <RemoteScreen
            press={(code) => {
              try {
                session.current?.press(code);
              } catch (e: any) {
                setError(e?.message ?? String(e));
              }
            }}
            onDisconnect={() => {
              session.current?.close();
              session.current = null;
              setScreen('connect');
            }}
          />
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  safe: { flex: 1 },
});
