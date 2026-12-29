import { useEffect, useState } from 'react';
import { ActivityIndicator, AppState, View } from 'react-native';
import LandScreen from './screens/landScreen';
import OnboardingScreen from './screens/OnboardingScreen';
import SignUpScreen from './screens/SignUpScreen';
import SignInScreen from './screens/SignInScreen';
import SuccessScreen from './screens/SuccessScreen';
import HomeScreen from './screens/HomeScreen';
import { getToken, setToken } from './services/api';
import {
  clearSession,
  getInitialScreen,
  hasAccount,
  loadSession,
  markHasAccount,
  saveSession,
  touchLastOpen,
} from './services/session';

export default function CustomerApp() {
  const [screen, setScreen] = useState('loading');
  const [user, setUser] = useState(null);
  const [accountExists, setAccountExists] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  async function logout() {
    await clearSession();
    setToken(null);
    setUser(null);
    setLoggedIn(false);
    setScreen('signin');
  }

  // Remember the login so a reload goes straight back to Home
  async function rememberLogin(signedInUser) {
    setUser(signedInUser || null);
    setLoggedIn(true);
    await markHasAccount();
    setAccountExists(true);
    await saveSession({ token: getToken(), user: signedInUser || null });
  }

  async function handleSignedUp(newUser) {
    await rememberLogin(newUser);
    setScreen('success-signup');
  }

  async function handleSignedIn(signedInUser) {
    await rememberLogin(signedInUser);
    setScreen('success-signin');
  }

  // On every start or reload:
  //   not used for 24 hours (or first time) -> landing screen
  //   logged in                             -> Home
  //   not logged in                         -> Sign In (Sign Up if no account yet)
  useEffect(() => {
    (async () => {
      const account = await hasAccount();
      setAccountExists(account);

      const session = await loadSession();
      if (session?.token) {
        setToken(session.token);
        setUser(session.user || null);
        setLoggedIn(true);
      }

      let first = await getInitialScreen();
      if (first === 'signin' && !account) first = 'signup';
      setScreen(first);
    })();
  }, []);

  // Keep the "last used" time fresh while the app is open and when it is closed
  useEffect(() => {
    const timer = setInterval(() => {
      if (AppState.currentState === 'active') touchLastOpen();
    }, 60 * 1000);

    const subscription = AppState.addEventListener('change', () => {
      touchLastOpen();
    });

    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);

  if (screen === 'loading') {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' }}>
        <ActivityIndicator size="large" color="#1F8F3A" />
      </View>
    );
  }

  // After the landing screen: logged in -> Home, new phone -> onboarding, returning user -> sign in
  if (screen === 'landing') {
    return (
      <LandScreen
        onFinish={() => setScreen(loggedIn ? 'home' : accountExists ? 'signin' : 'onboarding')}
      />
    );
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

  return <HomeScreen user={user} onLogout={logout} />;
}