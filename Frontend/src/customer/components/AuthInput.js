import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function AuthInput({ icon, secure, error, ...props }) {
  const [hidden, setHidden] = useState(!!secure);

  return (
    <View style={styles.wrap}>
      <View style={[styles.field, error && styles.fieldError]}>
        <Ionicons name={icon} size={20} color="#6B8F77" />
        <TextInput
          style={styles.input}
          placeholderTextColor="#9AA8A0"
          secureTextEntry={hidden}
          autoCapitalize="none"
          {...props}
        />
        {secure && (
          <Pressable onPress={() => setHidden(h => !h)} hitSlop={8}>
            <Ionicons name={hidden ? 'eye-off-outline' : 'eye-outline'} size={20} color="#6B8F77" />
          </Pressable>
        )}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 14 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F8F4',
    borderWidth: 1,
    borderColor: '#DDEBE0',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 54,
  },
  fieldError: { borderColor: '#D64545' },
  input: { flex: 1, marginLeft: 10, fontSize: 16, color: '#1A1A1A' },
  error: { color: '#D64545', fontSize: 13, marginTop: 4, marginLeft: 4 },
});