import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, RADIUS } from '@/utils/constants';
import FormField from '@/components/common/FormField';
import { GradientButton } from '@/components/common/ThemedView';
import { useRegister } from '@/hooks/useAuth';
import type { UserType } from '@/types';

export default function RegisterScreen() {
  const router = useRouter();
  const { mutate: register, isPending } = useRegister();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [galleryName, setGalleryName] = useState('');
  const [userType, setUserType] = useState<UserType>('Visitor');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!displayName) e.displayName = 'Display name is required';
    if (!email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Enter a valid email';
    if (!password) e.password = 'Password is required';
    else if (password.length < 8) e.password = 'At least 8 characters';
    else if (!/[A-Z]/.test(password)) e.password = 'Must contain uppercase letter';
    else if (!/[0-9]/.test(password)) e.password = 'Must contain a number';
    else if (!/[^a-zA-Z0-9]/.test(password)) e.password = 'Must contain a special character';
    if (userType === 'Artist' && !galleryName) e.galleryName = 'Gallery name is required for artists';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = () => {
    if (!validate()) return;
    register({
      email: email.trim(),
      password,
      displayName: displayName.trim(),
      userType,
      galleryName: userType === 'Artist' ? galleryName.trim() : undefined,
    });
  };

  return (
    <LinearGradient colors={['#0f0f1a', '#1a1a2e', '#0f0f1a']} style={styles.bg}>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Back */}
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>

            <View style={styles.header}>
              <Text style={styles.heading}>Create account</Text>
              <Text style={styles.subheading}>Join the art community</Text>
            </View>

            <View style={styles.card}>
              {/* Account type selector */}
              <Text style={styles.typeLabel}>I am a…</Text>
              <View style={styles.typeRow}>
                {(['Visitor', 'Artist'] as UserType[]).map((type) => (
                  <TouchableOpacity
                    key={type}
                    onPress={() => setUserType(type)}
                    style={[styles.typeBtn, userType === type && styles.typeBtnActive]}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.typeIcon}>{type === 'Visitor' ? '👁️' : '🎨'}</Text>
                    <Text style={[styles.typeBtnText, userType === type && styles.typeBtnTextActive]}>
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.form}>
                <FormField label="Display Name" leftIcon="person-outline" value={displayName}
                  onChangeText={setDisplayName} error={errors.displayName} placeholder="Your name" />
                <FormField label="Email" leftIcon="mail-outline" value={email}
                  onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none"
                  error={errors.email} placeholder="you@example.com" />
                <FormField label="Password" leftIcon="lock-closed-outline" value={password}
                  onChangeText={setPassword} secureToggle error={errors.password} placeholder="Min 8 chars" />

                {userType === 'Artist' && (
                  <FormField label="Gallery Name" leftIcon="business-outline" value={galleryName}
                    onChangeText={setGalleryName} error={errors.galleryName}
                    placeholder="e.g. My Virtual Gallery" />
                )}

                <GradientButton title="Create Account" onPress={handleRegister} loading={isPending} />

                <TouchableOpacity onPress={() => router.push('/auth/login')} style={styles.loginBtn}>
                  <Text style={styles.loginText}>
                    Already have an account? <Text style={styles.loginLink}>Sign in</Text>
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  safe: { flex: 1 },
  scroll: { flexGrow: 1, padding: SPACING.lg },
  backBtn: { padding: SPACING.sm, alignSelf: 'flex-start', marginBottom: SPACING.md },
  header: { marginBottom: SPACING.xl },
  heading: { fontSize: FONT_SIZES['3xl'], fontWeight: '800', color: '#fff' },
  subheading: { fontSize: FONT_SIZES.sm, color: COLORS.stone[400], marginTop: 4 },
  card: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: RADIUS['2xl'],
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  typeLabel: { fontSize: FONT_SIZES.sm, fontWeight: '600', color: COLORS.stone[200], marginBottom: SPACING.sm },
  typeRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.lg },
  typeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  typeBtnActive: { borderColor: COLORS.gallery[500], backgroundColor: 'rgba(139,92,246,0.15)' },
  typeIcon: { fontSize: 18 },
  typeBtnText: { fontSize: FONT_SIZES.sm, fontWeight: '600', color: COLORS.stone[300] },
  typeBtnTextActive: { color: COLORS.gallery[300] },
  form: { gap: SPACING.md },
  loginBtn: { alignItems: 'center' },
  loginText: { fontSize: FONT_SIZES.sm, color: COLORS.stone[400] },
  loginLink: { color: COLORS.gallery[400], fontWeight: '700' },
});
