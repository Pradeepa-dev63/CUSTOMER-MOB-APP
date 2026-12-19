import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import authApi from '../services/api';
import AuthInput from '../components/AuthInput';
import VerifiedField from '../components/VerifiedField';

const GREEN = '#1F8F3A';

function Shell({ title, subtitle, children }) {
  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// Step 1 "details": name + mobile (OTP) + email (OTP) + terms
// Step 2 "password": set a password, then the account is created
export default function SignUpScreen({ onSignedUp, onGoSignIn }) {
  const [step, setStep] = useState('details');

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [phoneProof, setPhoneProof] = useState('');
  const [emailProof, setEmailProof] = useState('');
  const [agree, setAgree] = useState(false);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleSignup() {
    setError('');

    if (name.trim().length < 2) return setError('Enter your name (at least 2 characters).');
    if (!phoneProof) return setError('Verify your mobile number with the OTP.');
    if (!emailProof) return setError('Verify your email with the OTP.');
    if (!agree) return setError('Please accept the Terms & Conditions and Privacy Policy.');

    setStep('password');
  }

  async function handleSetPassword() {
    setError('');

    if (password.length < 8) return setError('Password must be at least 8 characters.');
    if (password !== confirmPassword) return setError('Passwords do not match.');

    try {
      setLoading(true);

      const response = await authApi.post('/register', {
        name: name.trim(),
        phone: `+91${phone}`,
        email: email.trim().toLowerCase(),
        password,
        phoneProof,
        emailProof,
      });

      if (response.data.pendingApproval) {
        Alert.alert(
          'Account created',
          'Your account is waiting for approval. You can sign in once it is approved.',
          [{ text: 'OK', onPress: onGoSignIn }]
        );
        return;
      }

      onSignedUp?.(response.data.user);
    } catch (requestError) {
      const message =
        requestError.message || 'Could not create the account. Please try again.';
      setError(message);

      // The verification expired or was rejected: go back and verify again
      if (requestError.status === 400 && /Verify your/i.test(message)) {
        setPhoneProof('');
        setEmailProof('');
        setStep('details');
      }
    } finally {
      setLoading(false);
    }
  }

  if (step === 'password') {
    return (
      <Shell title="Set Password" subtitle="Choose a password for your new account.">
        <AuthInput
          icon="lock-closed-outline"
          placeholder="New Password"
          secure
          value={password}
          onChangeText={text => {
            setPassword(text);
            setError('');
          }}
        />
        <AuthInput
          icon="lock-closed-outline"
          placeholder="Confirm Password"
          secure
          value={confirmPassword}
          onChangeText={text => {
            setConfirmPassword(text);
            setError('');
          }}
        />

        {error ? <Text style={styles.errorBox}>{error}</Text> : null}

        <Pressable
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleSetPassword}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? 'Saving...' : 'Create Account'}</Text>
        </Pressable>

        <Pressable
          style={styles.secondary}
          onPress={() => {
            setError('');
            setStep('details');
          }}
          disabled={loading}
        >
          <Text style={styles.secondaryText}>Back</Text>
        </Pressable>
      </Shell>
    );
  }

  return (
    <Shell title="Create an account" subtitle="Sign up to get fresh groceries from local stores.">
      <AuthInput
        icon="person-outline"
        placeholder="Full Name"
        autoCapitalize="words"
        value={name}
        onChangeText={text => {
          setName(text);
          setError('');
        }}
      />

      <VerifiedField
        channel="phone"
        label="Mobile"
        value={phone}
        onChange={setPhone}
        onVerified={proof => {
          setPhoneProof(proof);
          setError('');
        }}
        onReset={() => setPhoneProof('')}
      />

      <VerifiedField
        channel="email"
        label="Email"
        value={email}
        onChange={setEmail}
        onVerified={proof => {
          setEmailProof(proof);
          setError('');
        }}
        onReset={() => setEmailProof('')}
      />

      <Pressable
        style={styles.terms}
        onPress={() => {
          setAgree(a => !a);
          setError('');
        }}
      >
        <Ionicons
          name={agree ? 'checkbox' : 'square-outline'}
          size={24}
          color={GREEN}
        />
        <Text style={styles.termsText}>
          I agree to <Text style={styles.link}>Terms &amp; Conditions</Text> &amp;{' '}
          <Text style={styles.link}>Privacy Policy</Text>.
        </Text>
      </Pressable>

      {error ? <Text style={styles.errorBox}>{error}</Text> : null}

      <Pressable style={styles.button} onPress={handleSignup}>
        <Text style={styles.buttonText}>Signup</Text>
      </Pressable>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Already have an account? </Text>
        <Pressable onPress={onGoSignIn}>
          <Text style={styles.link}>Login</Text>
        </Pressable>
      </View>
    </Shell>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 48 },
  title: { fontSize: 30, fontWeight: '800', color: '#1F3D2B' },
  subtitle: { marginTop: 8, marginBottom: 24, fontSize: 16, lineHeight: 22, color: '#555555' },
  terms: { flexDirection: 'row', alignItems: 'center', marginTop: 6, marginBottom: 4 },
  termsText: { flex: 1, marginLeft: 10, fontSize: 14, lineHeight: 20, color: '#344054' },
  errorBox: {
    marginTop: 10,
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#FEF3F2',
    color: '#D92D20',
    fontSize: 14,
  },
  button: {
    marginTop: 16,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: GREEN,
    alignItems: 'center',
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  secondary: {
    marginTop: 12,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: GREEN,
    alignItems: 'center',
  },
  secondaryText: { color: GREEN, fontSize: 16, fontWeight: '600' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  footerText: { color: '#555555', fontSize: 15 },
  link: { color: GREEN, fontSize: 15, fontWeight: '700' },
});
