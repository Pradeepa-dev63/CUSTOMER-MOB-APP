import AsyncStorage from '@react-native-async-storage/async-storage';

const SESSION_KEY = 'nearshop-session';
const ACCOUNT_KEY = 'nearshop-has-account';
const LAST_OPEN_KEY = 'nearshop-last-open';

export const LANDING_AFTER_MS = 24 * 60 * 60 * 1000;

export async function saveSession(session) {
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export async function loadSession() {
  const raw = await AsyncStorage.getItem(SESSION_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch {
    await AsyncStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export async function clearSession() {
  await AsyncStorage.removeItem(SESSION_KEY);
}

export async function markHasAccount() {
  await AsyncStorage.setItem(ACCOUNT_KEY, 'true');
}

export async function hasAccount() {
  return (await AsyncStorage.getItem(ACCOUNT_KEY)) === 'true';
}

export async function touchLastOpen() {
  await AsyncStorage.setItem(LAST_OPEN_KEY, String(Date.now()));
}

export async function shouldShowLanding() {
  const raw = await AsyncStorage.getItem(LAST_OPEN_KEY);
  const lastOpen = Number(raw);

  if (!raw || !Number.isFinite(lastOpen)) return true;

  return Date.now() - lastOpen >= LANDING_AFTER_MS;
}

export async function getInitialScreen() {
  const showLanding = await shouldShowLanding();
  const session = await loadSession();

  // Update only after checking the previous open time.
  await touchLastOpen();

  if (showLanding) return 'landing';
  if (session?.token) return 'home';

  return 'signin';
}