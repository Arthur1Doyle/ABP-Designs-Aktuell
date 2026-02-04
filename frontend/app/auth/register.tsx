// app/auth/register.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { BASE_URL } from '../config'; // <-- ngrok-URL zentral

// ---------- Types ----------
type Gender = 'male' | 'female';

type RegisterFormData = {
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
  full_name: string;
  preferred_gender: Gender;
};

export default function RegisterScreen() {
  // ---------- State ----------
  const [formData, setFormData] = useState<RegisterFormData>({
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
    full_name: '',
    preferred_gender: 'male',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Typsichere Update-Funktion
  const updateFormData = <K extends keyof RegisterFormData>(
    field: K,
    value: RegisterFormData[K]
  ) => setFormData(prev => ({ ...prev, [field]: value }));

  // ---------- Handlers ----------
  const handleRegister = async () => {
    const { email, username, password, confirmPassword, full_name, preferred_gender } = formData;

    if (!email || !username || !password || !full_name) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          username,
          password,
          full_name,
          preferred_gender,
        }),
      });

      const data = await res.json().catch(() => ({} as any));
      if (!res.ok) {
        throw new Error(data?.detail || `Registration failed (${res.status})`);
      }

      Alert.alert('Success', 'Registration successful!');
      router.replace('/auth/login'); // oder '/dashboard'
    } catch (error: any) {
      Alert.alert('Registration Failed', error?.message || 'Please try again');
    } finally {
      setLoading(false);
    }
  };

  // ---------- UI ----------
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardContainer}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Join the fashion revolution</Text>
          </View>

          <View style={styles.form}>
            {/* Full Name */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Full Name *</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="person-outline" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your full name"
                  value={formData.full_name}
                  onChangeText={v => updateFormData('full_name', v)}
                  autoCapitalize="words"
                />
              </View>
            </View>

            {/* Username */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Username *</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="at-outline" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter username"
                  value={formData.username}
                  onChangeText={v => updateFormData('username', v)}
                  autoCapitalize="none"
                />
              </View>
            </View>

            {/* Email */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Email *</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="mail-outline" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter email"
                  value={formData.email}
                  onChangeText={v => updateFormData('email', v)}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </View>
            </View>

            {/* Gender */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Preferred Gender Model</Text>
              <View style={styles.genderRow}>
                <TouchableOpacity
                  style={[styles.genderOption, formData.preferred_gender === 'male' && styles.genderOptionSelected]}
                  onPress={() => updateFormData('preferred_gender', 'male')}
                >
                  <Ionicons name="male" size={24} color={formData.preferred_gender === 'male' ? '#007AFF' : '#666'} />
                  <Text style={[styles.genderText, formData.preferred_gender === 'male' && styles.genderTextActive]}>
                    Male
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.genderOption, formData.preferred_gender === 'female' && styles.genderOptionSelected]}
                  onPress={() => updateFormData('preferred_gender', 'female')}
                >
                  <Ionicons name="female" size={24} color={formData.preferred_gender === 'female' ? '#007AFF' : '#666'} />
                  <Text style={[styles.genderText, formData.preferred_gender === 'female' && styles.genderTextActive]}>
                    Female
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Password */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Password *</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter password"
                  value={formData.password}
                  onChangeText={v => updateFormData('password', v)}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Ionicons name={showPassword ? 'eye-outline' : 'eye-off-outline'} size={20} color="#666" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Confirm Password */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Confirm Password *</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Confirm password"
                  value={formData.confirmPassword}
                  onChangeText={v => updateFormData('confirmPassword', v)}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                  <Ionicons name={showConfirmPassword ? 'eye-outline' : 'eye-off-outline'} size={20} color="#666" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Register Button */}
            <TouchableOpacity
              style={[styles.registerButton, loading && styles.registerButtonDisabled]}
              onPress={handleRegister}
              disabled={loading}
            >
              <Text style={styles.registerButtonText}>
                {loading ? 'Creating Account...' : 'Create Account'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.bottomSection}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.push('/auth/login')}>
              <Text style={styles.loginLink}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ---------- Styles ----------
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  keyboardContainer: { flex: 1 },
  scrollContainer: { flexGrow: 1, padding: 24 },
  header: { marginTop: 32, marginBottom: 32 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#666' },
  form: { flex: 1 },
  inputContainer: { marginBottom: 20 },
  label: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 8 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 12,
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 16,
    height: 56,
  },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, fontSize: 16, color: '#333' },
  genderRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  genderOption: {
    flex: 0.48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 12,
    backgroundColor: '#F8F9FA',
    paddingVertical: 16,
    paddingHorizontal: 8,
  },
  genderOptionSelected: { borderColor: '#007AFF', backgroundColor: '#F0F8FF' },
  genderText: { fontSize: 16, color: '#666', fontWeight: '500' },
  genderTextActive: { color: '#007AFF', fontWeight: '600' },
  registerButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 24,
  },
  registerButtonDisabled: { backgroundColor: '#B0B0B0' },
  registerButtonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  bottomSection: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingTop: 24 },
  loginText: { fontSize: 16, color: '#666' },
  loginLink: { fontSize: 16, color: '#007AFF', fontWeight: '600' },
});
