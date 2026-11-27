import AsyncStorage from '@react-native-async-storage/async-storage';
import { Credentials, generateCredentials } from './protocol/cert';

const CREDS_KEY = 'spaceremote.creds';
const HOST_KEY = 'spaceremote.host';
const PAIRED_KEY = 'spaceremote.paired';

// Сертификат создаётся один раз и хранится на телефоне.
export async function loadOrCreateCredentials(): Promise<Credentials> {
  const raw = await AsyncStorage.getItem(CREDS_KEY);
  if (raw) return JSON.parse(raw) as Credentials;
  const creds = generateCredentials();
  await AsyncStorage.setItem(CREDS_KEY, JSON.stringify(creds));
  return creds;
}

export async function loadHost(): Promise<string> {
  return (await AsyncStorage.getItem(HOST_KEY)) ?? '';
}

export async function saveHost(host: string): Promise<void> {
  await AsyncStorage.setItem(HOST_KEY, host);
}

export async function isPaired(host: string): Promise<boolean> {
  return (await AsyncStorage.getItem(PAIRED_KEY)) === host;
}

export async function markPaired(host: string): Promise<void> {
  await AsyncStorage.setItem(PAIRED_KEY, host);
}

export async function forgetPairing(): Promise<void> {
  await AsyncStorage.multiRemove([PAIRED_KEY, CREDS_KEY]);
}
