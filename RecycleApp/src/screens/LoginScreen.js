import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { api, setAuthToken } from '../services/api';

const COLORS = {
  green: '#2D9B5A',
  dark: '#1A1A1A',
  gray: '#888',
  border: '#E0E0E0',
  bg: '#F5FBF7',
};

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleContinue() {
    if (!email.trim()) {
      Alert.alert('Eroare', 'Introdu un email.');
      return;
    }

    try {
      setLoading(true);

      const result = await api.login(email.trim());
      setAuthToken(result.token);

      navigation.navigate('Onboarding');
    } catch (error) {
      Alert.alert('Login failed', error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View style={styles.hero}>
          <LinearGradient colors={['#C8EAE0', '#A8D8C8', '#7FC5B0']} style={styles.blob} />
          <View style={[styles.leaf, styles.leafTL]} />
          <View style={[styles.leaf, styles.leafTR]} />

          <View style={styles.logoWrap}>
            <Ionicons name="leaf" size={36} color="#2D9B5A" />
          </View>
        </View>

        <View style={styles.form}>
          <Text style={styles.title}>Create an account</Text>
          <Text style={styles.subtitle}>Enter your email to sign up for this app</Text>

          <TextInput
            style={styles.input}
            placeholder="email@domain.com"
            placeholderTextColor="#BBB"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <TouchableOpacity
            style={styles.btnPrimary}
            onPress={handleContinue}
            activeOpacity={0.85}
            disabled={loading}
          >
            <Text style={styles.btnPrimaryText}>
              {loading ? 'Se conecteaza...' : 'Continue'}
            </Text>
          </TouchableOpacity>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity style={styles.btnSocial} activeOpacity={0.8}>
            <Ionicons name="logo-google" size={20} color="#EA4335" />
            <Text style={styles.btnSocialText}>Continue with Google</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.btnSocial} activeOpacity={0.8}>
            <Ionicons name="logo-apple" size={20} color="#000" />
            <Text style={styles.btnSocialText}>Continue with Apple</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  hero: {
    height: 260,
    position: 'relative',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  blob: {
    position: 'absolute',
    top: -30,
    left: -40,
    right: -40,
    height: 290,
    borderBottomLeftRadius: 200,
    borderBottomRightRadius: 200,
  },
  leaf: {
    position: 'absolute',
    width: 80,
    height: 100,
    backgroundColor: '#5AAB85',
    borderRadius: 80,
    opacity: 0.7,
  },
  leafTL: { top: 20, left: -20, transform: [{ rotate: '-30deg' }] },
  leafTR: { top: 15, right: -20, transform: [{ rotate: '30deg' }] },
  logoWrap: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
    zIndex: 3,
  },
  form: {
    flex: 1,
    paddingHorizontal: 28,
    paddingTop: 36,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111',
    textAlign: 'center',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginBottom: 24,
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    padding: 15,
    fontSize: 14,
    color: '#333',
    backgroundColor: '#FAFAFA',
    marginBottom: 14,
  },
  btnPrimary: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  btnPrimaryText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '600',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E8E8E8',
  },
  dividerText: {
    marginHorizontal: 12,
    color: '#BBB',
    fontSize: 13,
  },
  btnSocial: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    backgroundColor: '#FFF',
  },
  btnSocialText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#222',
  },
});
