import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import authApi from '../services/api';

const RESEND_SECONDS = 60;
const GREEN = '#1F8F3A';

// One field that proves ownership of a mobile number or an email:
//   [ value ........ Send OTP ]  ->  [ OTP ........ Verify ]  ->  Verified ✓
export default function VerifiedField({
  channel, // 'phone' | 'email'
  label,
  value,
  onChange,
  onVerified, // (proofToken) => void
  onReset,
}) {
  const isPhone = channel === 'phone';

  const [verificationId, setVerificationId] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [code, setCode] = useState('');
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown(s => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const destination = () => (isPhone ? `+91${value}` : value.trim().toLowerCase());

  function valueError() {
    if (isPhone) {
      return /^[6-9]\d{9}$/.test(value) ? '' : 'Enter a valid 10-digit mobile number.';
    }
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? '' : 'Enter a valid email address.';
  }

  function resetVerification() {
    setVerificationId('');
    setShowCode(false);
    setCode('');
    setCooldown(0);
    setError('');
    setInfo('');
    if (verified) {
      setVerified(false);
      onReset?.();
    }
  }

  function handleValueChange(text) {
    onChange(isPhone ? text.replace(/\D/g, '').slice(0, 10) : text);
    resetVerification();
  }

  async function handleSend() {
    const problem = valueError();
    if (problem) {
      setError(problem);
      return;
    }
    setError('');
    setInfo('');

    try {
      setSending(true);

      // After the first send, the same request is re-sent (60 s apart)
      const response = verificationId
        ? await authApi.post('/resend-otp', { verificationId })
        : await authApi.post('/otp/send', { channel, destination: destination() });

      if (!verificationId) setVerificationId(response.data.verificationId);

      setShowCode(true);
      setCooldown(RESEND_SECONDS);
      setInfo(isPhone ? 'OTP sent to your mobile.' : 'OTP sent to your email.');
    } catch (requestError) {
      const data = requestError.data;

      // Delivery failed, but a code request exists and can be resent
      if (data?.verificationId) {
        setVerificationId(data.verificationId);
        setShowCode(true);
        setCooldown(RESEND_SECONDS);
        setInfo(data.message || 'The OTP could not be delivered. You can resend it.');
        return;
      }

      setError(requestError.message || 'Could not send the OTP. Try again.');
    } finally {
      setSending(false);
    }
  }

  async function handleVerify() {
    if (!/^\d{6}$/.test(code)) {
      setError('Enter the six-digit OTP.');
      return;
    }
    setError('');

    try {
      setVerifying(true);
      const response = await authApi.post('/otp/verify', { verificationId, code });

      setVerified(true);
      setShowCode(false);
      setInfo('');
      onVerified(response.data.proof);
    } catch (requestError) {
      setError(requestError.message || 'Verification failed. Check the OTP and try again.');
    } finally {
      setVerifying(false);
    }
  }

  const sendLabel = verificationId
    ? cooldown > 0
      ? `Resend in ${cooldown}s`
      : 'Resend OTP'
    : 'Send OTP';

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>

      <View style={[styles.group, verified && styles.groupVerified]}>
        {isPhone && <Text style={styles.prefix}>+91</Text>}

        <TextInput
          style={styles.input}
          placeholder={label}
          placeholderTextColor="#9AA8A0"
          value={value}
          onChangeText={handleValueChange}
          editable={!verified}
          keyboardType={isPhone ? 'number-pad' : 'email-address'}
          autoCapitalize="none"
          autoCorrect={false}
        />

        {verified ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Verified ✓</Text>
          </View>
        ) : (
          <Pressable
            style={[styles.button, (sending || cooldown > 0) && styles.buttonDisabled]}
            onPress={handleSend}
            disabled={sending || cooldown > 0}
          >
            <Text style={styles.buttonText}>{sending ? 'Sending...' : sendLabel}</Text>
          </Pressable>
        )}
      </View>

      {showCode && !verified && (
        <>
          <Text style={[styles.label, styles.otpLabel]}>
            {isPhone ? 'Mobile OTP' : 'Email OTP'}
          </Text>
          <View style={styles.group}>
            <TextInput
              style={styles.input}
              placeholder="Enter 6-digit OTP"
              placeholderTextColor="#9AA8A0"
              value={code}
              onChangeText={text => {
                setCode(text.replace(/\D/g, '').slice(0, 6));
                setError('');
              }}
              maxLength={6}
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              autoComplete="sms-otp"
            />
            <Pressable
              style={[styles.button, verifying && styles.buttonDisabled]}
              onPress={handleVerify}
              disabled={verifying}
            >
              <Text style={styles.buttonText}>{verifying ? 'Verifying...' : 'Verify'}</Text>
            </Pressable>
          </View>
        </>
      )}

      {info ? <Text style={styles.info}>{info}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 14 },
  label: { marginBottom: 6, fontSize: 14, fontWeight: '500', color: '#344054' },
  otpLabel: { marginTop: 12 },
  group: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F8F4',
    borderWidth: 1,
    borderColor: '#DDEBE0',
    borderRadius: 12,
    height: 54,
    paddingLeft: 14,
    paddingRight: 8,
  },
  groupVerified: { backgroundColor: '#E9F6EE', borderColor: '#A6D8B9' },
  prefix: { marginRight: 10, fontSize: 16, fontWeight: '700', color: '#475467' },
  input: { flex: 1, minWidth: 0, fontSize: 16, color: '#1A1A1A' },
  button: {
    height: 36,
    paddingHorizontal: 14,
    marginLeft: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: GREEN,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: GREEN, fontSize: 13, fontWeight: '700' },
  badge: { marginLeft: 8, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: '#D5F0DF' },
  badgeText: { color: '#15803D', fontSize: 13, fontWeight: '700' },
  info: { marginTop: 6, color: '#15803D', fontSize: 13 },
  error: { marginTop: 6, color: '#D92D20', fontSize: 13 },
});
