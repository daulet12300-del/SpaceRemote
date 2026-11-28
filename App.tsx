import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, SafeAreaView, StatusBar, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { Starfield } from './src/components/Starfield';
import { ConnectScreen } from './src/screens/ConnectScreen';
import { PinScreen } from './src/screens/PinScreen';
import { RemoteScreen } from './src/screens/RemoteScreen';
import { pairTelevision } from './src/protocol/pairing';
import { RemoteSession, FieldStatus } from './src/protocol/remote';
import { Credentials } from './src/protocol/cert';
import { ConnState } from './src/components/StatusPill';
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

const MAX_BACKOFF_MS = 15000;

export default function App() {
  const [screen, setScreen] = useState<Screen>('connect');
  const [creds, setCreds] = useState<Credentials | null>(null);
  const [host, setHost] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [connState, setConnState] = useState<ConnState>('offline');
  const [field, setField] = useState<FieldStatus | null>(null);

  const session = useRef<RemoteSession | null>(null);
  const pinResolver = useRef<((pin: string) => void) | null>(null);
  const retryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const backoff = useRef(1000);
  const wantRemote = useRef(false); // пользователь хочет быть подключённым
  const latest = useRef({ host: '', creds: null as Credentials | null });

  useEffect(() => {
    latest.current = { host, creds };
  }, [host, creds]);

  // Запуск: загружаем сохранённые данные
  useEffect(() => {
    (async () => {
      setCreds(await loadOrCreateCredentials());
      setHost(await loadHost());
    })().catch((e) => setError(String(e)));
    return () => {
      wantRemote.current = false;
      if (retryTimer.current) clearTimeout(retryTimer.current);
      session.current?.close();
    };
  }, []);

  const clearRetry = () => {
    if (retryTimer.current) clearTimeout(retryTimer.current);
    retryTimer.current = null;
  };

  // Подключение к пульту без повторного сопряжения. Вызывается при старте, после обрыва и при возврате в приложение.
  const connectRemote = useCallback(async () => {
    const { host: target, creds: c } = latest.current;
    if (!c || !target || !wantRemote.current) return;
    if (session.current?.isAlive()) return;
    clearRetry();
    setConnState('connecting');
    try {
      session.current = await RemoteSession.connect(target, c, {
        onClose: () => {
          session.current = null;
          setField(null);
          if (wantRemote.current) {
            setConnState('offline');
            scheduleRetry();
          }
        },
        onField: (status) => setField(status),
      });
      backoff.current = 1000;
      setConnState('online');
      setError(null);
    } catch {
      session.current = null;
      setConnState('offline');
      scheduleRetry();
    }
  }, []);

  const scheduleRetry = () => {
    clearRetry();
    const delay = backoff.current;
    backoff.current = Math.min(backoff.current * 2, MAX_BACKOFF_MS);
    retryTimer.current = setTimeout(() => {
      connectRemote();
    }, delay);
  };

  // Возврат в приложение: iOS приостанавливает сокеты в фоне, поэтому переподключаемся сразу.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && wantRemote.current) {
        backoff.current = 1000;
        connectRemote();
      }
    });
    return () => sub.remove();
  }, [connectRemote]);

  const openRemote = async (target: string, c: Credentials) => {
    wantRemote.current = true;
    setScreen('remote');
    latest.current = { host: target, creds: c };
    await connectRemote();
  };

  const handleConnect = async (target: string) => {
    if (!creds) return;
    setError(null);
    setBusy(true);
    try {
      await saveHost(target);
      setHost(target);
      if (!(await isPaired(target))) {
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

  const handleDisconnect = () => {
    wantRemote.current = false;
    clearRetry();
    session.current?.close();
    session.current = null;
    setConnState('offline');
    setScreen('connect');
  };

  const handleForget = async () => {
    handleDisconnect();
    await forgetPairing();
    setCreds(await loadOrCreateCredentials());
    setError('Сопряжение сброшено. Подключитесь заново.');
  };

  // Любая неудачная отправка означает обрыв: сразу пробуем переподключиться.
  const afterFailure = () => {
    if (wantRemote.current) {
      setConnState('offline');
      backoff.current = 1000;
      connectRemote();
    }
  };

  const press = (code: number): boolean => {
    const ok = session.current?.press(code) ?? false;
    if (!ok) afterFailure();
    return ok;
  };

  const sendText = (text: string): boolean => {
    const ok = session.current?.sendText(text) ?? false;
    if (!ok) afterFailure();
    return ok;
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <Starfield />
      <SafeAreaView style={styles.safe}>
        {screen === 'connect' && (
          <Animated.View entering={FadeIn.duration(300)} exiting={FadeOut.duration(200)} style={styles.fill}>
            <ConnectScreen
              initialHost={host}
              busy={busy}
              error={error}
              onConnect={handleConnect}
              onForget={handleForget}
            />
          </Animated.View>
        )}
        {screen === 'pin' && (
          <Animated.View entering={FadeIn.duration(300)} style={styles.fill}>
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
          </Animated.View>
        )}
        {screen === 'remote' && (
          <Animated.View entering={FadeIn.duration(300)} style={styles.fill}>
            <RemoteScreen
              host={host}
              state={connState}
              field={field}
              press={press}
              sendText={sendText}
              onDisconnect={handleDisconnect}
            />
          </Animated.View>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgBottom },
  safe: { flex: 1 },
  fill: { flex: 1 },
});
