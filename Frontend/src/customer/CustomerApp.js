import { useEffect, useState } from 'react';
import { ActivityIndicator, AppState, View } from 'react-native';
import LandScreen from './screens/landScreen';
import OnboardingScreen from './screens/OnboardingScreen';
import SignUpScreen from './screens/SignUpScreen';
import SignInScreen from './screens/SignInScreen';
import SuccessScreen from './screens/SuccessScreen';
import HomeScreen from './screens/HomeScreen';
import { getToken, setToken } from "./services/api";
import {
  clearSession,
  hasAccount,
  isExpired,
  loadSession,
  markHasAccount,
  saveSession,
  touchSession,
} from './services/session';

export default function CustomerApp() {
  const [screen, setScreen] = useState('loading');
  const [user, setUser] = useState(null);

  async function logout() {
    await clearSession();
    setToken(null);
    setUser(null);
    setScreen('signin');
  }

  // After SIGN UP: the account exists, but nothing is saved as "signed in".
  // So a reload shows Sign In.
  async function handleSignedUp(newUser) {
    setUser(newUser || null);
    await clearSession();
    await markHasAccount();
    setScreen('success-signup');
  }

  // After SIGN IN: save the login, so a reload stays on Home.
  async function handleSignedIn(signedInUser) {
    setUser(signedInUser || null);
    await saveSession({ token: getToken(), user: signedInUser });
    await markHasAccount();
    setScreen('success-signin');
  }

  // On start or reload
  useEffect(() => {
    (async () => {
      const session = await loadSession();

      if (session && !isExpired(session)) {
        setToken(session.token);
        setUser(session.user);
        setScreen('home'); // signed in: reload stays on Home
      } else if (session || (await hasAccount())) {
        await clearSession(); // expired, logged out, or just signed up
        setToken(null);
        setScreen('signin');
      } else {
        setScreen('landing'); // brand-new visitor
      }
    })();
  }, []);

  // While on Home: keep the sign-in alive, and check when the app comes back
  useEffect(() => {
    if (screen !== 'home') return undefined;

    const timer = setInterval(() => {
      if (AppState.currentState === 'active') touchSession();
    }, 30 * 1000);

    const subscription = AppState.addEventListener('change', async state => {
      if (state !== 'active') return;
      const session = await loadSession();
      if (session && isExpired(session)) logout();
      else if (session) touchSession();
    });

    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, [screen]);

  if (screen === 'loading') {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' }}>
        <ActivityIndicator size="large" color="#1F8F3A" />
      </View>
    );
  }

  if (screen === 'landing') {
    return <LandScreen onFinish={() => setScreen('onboarding')} />;
  }

  if (screen === 'onboarding') {
    return <OnboardingScreen onFinish={() => setScreen('signup')} />;
  }

  if (screen === 'signup') {
    return <SignUpScreen onSignedUp={handleSignedUp} onGoSignIn={() => setScreen('signin')} />;
  }

  if (screen === 'signin') {
    return <SignInScreen onSignedIn={handleSignedIn} onGoSignUp={() => setScreen('signup')} />;
  }

  if (screen === 'success-signup') {
    return <SuccessScreen variant="signup" onContinue={() => setScreen('home')} />;
  }

  if (screen === 'success-signin') {
    return <SuccessScreen variant="signin" onContinue={() => setScreen('home')} />;
  }

  // Home: the main app with bottom tabs
  return <HomeScreen user={user} onLogout={logout} />;
}