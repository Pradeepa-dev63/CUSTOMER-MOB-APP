import { useEffect, useState } from 'react';
import { ActivityIndicator, AppState, View } from 'react-native';
import LandScreen from './screens/landScreen';
import OnboardingScreen from './screens/OnboardingScreen';
import SignUpScreen from './screens/SignUpScreen';
import SignInScreen from './screens/SignInScreen';
import SuccessScreen from './screens/SuccessScreen';
import HomeScreen from './screens/HomeScreen';
import { setToken } from './services/api';
import {
  clearSession,
  hasAccount,
  markHasAccount,
  shouldShowLanding,
  touchLastOpen,
} from './services/session';

export default function CustomerApp() {
  const [screen, setScreen] = useState('loading');
  const [user, setUser] = useState(null);
  const [accountExists, setAccountExists] = useState(false);

  async function logout() {
    setToken(null);
    setUser(null);
    setScreen('signin');
  }

  // After SIGN UP or SIGN IN the phone remembers that an account exists
  async function handleSignedUp(newUser) {
    setUser(newUser || null);
    await markHasAccount();
    setAccountExists(true);
    setScreen('success-signup');
  }

  async function handleSignedIn(signedInUser) {
    setUser(signedInUser || null);
    await markHasAccount();
    setAccountExists(true);
    setScreen('success-signin');
  }

  // On every start or reload (the app is never signed in automatically):
  //   not used for 24 hours (or first time) -> landing screen
  //   used within 24 hours                  -> Sign In (or Sign Up if no account yet)
  useEffect(() => {
    (async () => {
      await clearSession(); // wipe any login saved by older versions
      setToken(null);

      const account = await hasAccount();
      setAccountExists(account);

      if (await shouldShowLanding()) {
        setScreen('landing');
      } else {
        setScreen(account ? 'signin' : 'signup');
      }

      await touchLastOpen();
    })();
  }, []);

  // Keep the "last used" time fresh while the app is open and when it is closed
  useEffect(() => {
    const timer = setInterval(() => {
      if (AppState.currentState === 'active') touchLastOpen();
    }, 60 * 1000);

    const subscription = AppState.addEventListener('change', () => {
      touchLastOpen(); // when the app goes to the background and when it comes back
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

  // After the landing screen: new phone -> onboarding and sign up, returning user -> sign in
  if (screen === 'landing') {
    return <LandScreen onFinish={() => setScreen(accountExists ? 'signin' : 'onboarding')} />;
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
