import AsyncStorage from '@react-native-async-storage/async-storage';

const SESSION_KEY = 'nearshop-session';
const ACCOUNT_KEY = 'nearshop-has-account';

// How long the app can stay unused before it asks you to sign in again
export const SESSION_TIMEOUT_MS = 10 * 60 * 1000; // 10 minutes

// ----- Login session (saved only after Sign In) -----
export async function saveSession({ token, user }) {
  try {
    await AsyncStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ token: token || null, user: user || null, lastActive: Date.now() })
    );
  } catch {
    // storage not available; the app still works, it just will not remember the login
  }
}

export async function loadSession() {
  try {
    const raw = await AsyncStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function touchSession() {
  const session = await loadSession();
  if (session) await saveSession({ token: session.token, user: session.user });
}

export async function clearSession() {
  try {
    await AsyncStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

export const isExpired = session =>
  !session || Date.now() - (session.lastActive || 0) > SESSION_TIMEOUT_MS;

// ----- "This phone already has an account" flag -----
export async function markHasAccount() {
  try {
    await AsyncStorage.setItem(ACCOUNT_KEY, 'true');
  } catch {
    // ignore
  }
}

export async function hasAccount() {
  try {
    return (await AsyncStorage.getItem(ACCOUNT_KEY)) === 'true';
  } catch {
    return false;
  }
}