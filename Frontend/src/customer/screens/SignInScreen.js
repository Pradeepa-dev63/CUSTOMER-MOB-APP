import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import authApi from '../services/api';
import AuthInput from '../components/AuthInput';

const GREEN = '#1F8F3A';

// Log in with mobile number + password (or email + password)
export default function SignInScreen({ onSignedIn, onGoSignUp }) {
  const [useEmail, setUseEmail] = useState(false);
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setError('');

    if (useEmail) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        return setError('Enter a valid email address.');
      }
    } else if (!/^[6-9]\d{9}$/.test(mobile)) {
      return setError('Enter a valid 10-digit mobile number.');
    }

    if (!password) return setError('Enter your password.');

    try {
      setLoading(true);

      const response = await authApi.post('/login', {
        identifier: useEmail ? email.trim().toLowerCase() : `+91${mobile}`,
        password,
      });

      onSignedIn?.(response.data.user);
    } catch (requestError) {
      setError(requestError.message || 'Unable to sign in');
    } finally {
      setLoading(false);
    }
  }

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
        <Text style={styles.title}>Log in to your account </Text>
        <Text style={styles.subtitle}>Continue shopping from your local stores..</Text>

        {useEmail ? (
          <AuthInput
            icon="mail-outline"
            placeholder="Email"
            keyboardType="email-address"
            value={email}
            onChangeText={text => {
              setEmail(text);
              setError('');
            }}
          />
        ) : (
          <View style={styles.group}>
            <Text style={styles.prefix}>+91</Text>
            <TextInput
              style={styles.input}
              placeholder="Mobile"
              placeholderTextColor="#9AA8A0"
              keyboardType="number-pad"
              value={mobile}
              onChangeText={text => {
                setMobile(text.replace(/\D/g, '').slice(0, 10));
                setError('');
              }}
            />
          </View>
        )}

        <AuthInput
          icon="lock-closed-outline"
          placeholder="Password"
          secure
          value={password}
          onChangeText={text => {
            setPassword(text);
            setError('');
          }}
        />

        <View style={styles.row}>
          <Pressable
            onPress={() => {
              setUseEmail(current => !current);
              setError('');
            }}
          >
            <Text style={styles.link}>
              {useEmail ? 'Use mobile number instead' : 'Use email instead'}
            </Text>
          </Pressable>
        </View>

        {error ? <Text style={styles.errorBox}>{error}</Text> : null}

        <Pressable
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? 'Signing In...' : 'Login'}</Text>
        </Pressable>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account? </Text>
          <Pressable onPress={onGoSignUp}>
            <Text style={styles.link}>Signup</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 48 },
  title: { fontSize: 30, fontWeight: '800', color: '#1F3D2B' },
  subtitle: { marginTop: 8, marginBottom: 28, fontSize: 16, lineHeight: 22, color: '#555555' },
  group: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F8F4',
    borderWidth: 1,
    borderColor: '#DDEBE0',
    borderRadius: 12,
    height: 54,
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  prefix: { marginRight: 10, fontSize: 16, fontWeight: '700', color: '#475467' },
  input: { flex: 1, fontSize: 16, color: '#1A1A1A' },
  row: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 2 },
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
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  footerText: { color: '#555555', fontSize: 15 },
  link: { color: GREEN, fontSize: 15, fontWeight: '700' },
});
