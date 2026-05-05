import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, RADIUS } from '@/utils/constants';
import FormField from '@/components/common/FormField';
import { GradientButton } from '@/components/common/ThemedView';
import { useForgotPassword } from '@/hooks/useAuth';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { mutate, isPending, isSuccess } = useForgotPassword();
  const [email, setEmail] = useState('');

  return (
    <LinearGradient colors={['#0f0f1a', '#1a1a2e', '#0f0f1a']} style={styles.bg}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>

          <View style={styles.iconWrap}>
            <LinearGradient colors={['#8b5cf6', '#7c3aed']} style={styles.iconBox}>
              <Ionicons name="lock-open-outline" size={32} color="#fff" />
            </LinearGradient>
          </View>

          <Text style={styles.heading}>Forgot password?</Text>
          <Text style={styles.sub}>Enter your email and we'll send you a reset link</Text>

          {isSuccess ? (
            <View style={styles.successCard}>
              <Ionicons name="checkmark-circle" size={40} color={COLORS.success} />
              <Text style={styles.successTitle}>Email sent!</Text>
              <Text style={styles.successText}>Check your inbox for the password reset link.</Text>
              <TouchableOpacity onPress={() => router.push('/auth/login')} style={styles.backToLogin}>
                <Text style={styles.backToLoginText}>Back to Sign In</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.card}>
              <FormField
                label="Email address"
                leftIcon="mail-outline"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="you@example.com"
              />
              <GradientButton
                title="Send Reset Link"
                onPress={() => email && mutate(email.trim())}
                loading={isPending}
                disabled={!email}
                style={{ marginTop: SPACING.sm }}
              />
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  safe: { flex: 1 },
  scroll: { flexGrow: 1, padding: SPACING.lg },
  backBtn: { padding: SPACING.sm, alignSelf: 'flex-start', marginBottom: SPACING.lg },
  iconWrap: { alignItems: 'center', marginBottom: SPACING.lg },
  iconBox: { width: 64, height: 64, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  heading: { fontSize: FONT_SIZES['2xl'], fontWeight: '800', color: '#fff', marginBottom: 6 },
  sub: { fontSize: FONT_SIZES.sm, color: COLORS.stone[400], lineHeight: 20, marginBottom: SPACING.xl },
  card: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: RADIUS['2xl'],
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    gap: SPACING.md,
  },
  successCard: {
    alignItems: 'center',
    backgroundColor: 'rgba(34,197,94,0.1)',
    borderRadius: RADIUS['2xl'],
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.3)',
    gap: SPACING.sm,
  },
  successTitle: { fontSize: FONT_SIZES.xl, fontWeight: '700', color: '#fff' },
  successText: { fontSize: FONT_SIZES.sm, color: COLORS.stone[400], textAlign: 'center', lineHeight: 20 },
  backToLogin: {
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.xl,
    paddingVertical: 12,
    backgroundColor: COLORS.gallery[600],
    borderRadius: RADIUS.full,
  },
  backToLoginText: { color: '#fff', fontWeight: '700' },
});
