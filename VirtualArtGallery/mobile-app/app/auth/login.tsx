import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  KeyboardAvoidingView, Platform, Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, FONT_SIZES, RADIUS } from '@/utils/constants';
import FormField from '@/components/common/FormField';
import { GradientButton } from '@/components/common/ThemedView';
import { useLogin } from '@/hooks/useAuth';

export default function LoginScreen() {
  const router = useRouter();
  const { mutate: login, isPending } = useLogin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const validate = () => {
    const e: typeof errors = {};
    if (!email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Enter a valid email';
    if (!password) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = () => {
    if (!validate()) return;
    login({ email: email.trim(), password });
  };

  return (
    <LinearGradient colors={['#0f0f1a', '#1a1a2e', '#0f0f1a']} style={styles.bg}>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Logo */}
            <View style={styles.logoArea}>
              <LinearGradient colors={['#8b5cf6', '#ec4899']} style={styles.logoBox}>
                <Text style={styles.logoLetter}>V</Text>
              </LinearGradient>
              <Text style={styles.logoTitle}>Virtual Art Gallery</Text>
              <Text style={styles.logoSub}>Your digital canvas awaits</Text>
            </View>

            {/* Form Card */}
            <View style={styles.card}>
              <Text style={styles.heading}>Welcome back</Text>
              <Text style={styles.subheading}>Sign in to your account</Text>

              <View style={styles.form}>
                <FormField
                  label="Email"
                  leftIcon="mail-outline"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  error={errors.email}
                  placeholder="you@example.com"
                />
                <FormField
                  label="Password"
                  leftIcon="lock-closed-outline"
                  value={password}
                  onChangeText={setPassword}
                  secureToggle
                  error={errors.password}
                  placeholder="••••••••"
                />

                <TouchableOpacity
                  onPress={() => router.push('/auth/forgot-password')}
                  style={styles.forgotBtn}
                >
                  <Text style={styles.forgotText}>Forgot password?</Text>
                </TouchableOpacity>

                <GradientButton title="Sign In" onPress={handleLogin} loading={isPending} />

                <View style={styles.dividerRow}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>or</Text>
                  <View style={styles.dividerLine} />
                </View>

                <TouchableOpacity onPress={() => router.push('/auth/register')} style={styles.registerBtn}>
                  <Text style={styles.registerText}>
                    Don't have an account? <Text style={styles.registerLink}>Sign up</Text>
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
  scroll: { flexGrow: 1, padding: SPACING.lg, justifyContent: 'center' },
  logoArea: { alignItems: 'center', marginBottom: SPACING['2xl'] },
  logoBox: {
    width: 64,
    height: 64,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    shadowColor: '#8b5cf6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  logoLetter: { fontSize: 32, fontWeight: '800', color: '#fff' },
  logoTitle: { fontSize: FONT_SIZES['2xl'], fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  logoSub: { fontSize: FONT_SIZES.sm, color: COLORS.stone[400], marginTop: 4 },
  card: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: RADIUS['2xl'],
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  heading: { fontSize: FONT_SIZES['2xl'], fontWeight: '800', color: '#fff', marginBottom: 4 },
  subheading: { fontSize: FONT_SIZES.sm, color: COLORS.stone[400], marginBottom: SPACING.xl },
  form: { gap: SPACING.md },
  forgotBtn: { alignSelf: 'flex-end', marginTop: -4 },
  forgotText: { fontSize: FONT_SIZES.sm, color: COLORS.gallery[400], fontWeight: '600' },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  dividerLine: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.1)' },
  dividerText: { fontSize: FONT_SIZES.sm, color: COLORS.stone[500] },
  registerBtn: { alignItems: 'center' },
  registerText: { fontSize: FONT_SIZES.sm, color: COLORS.stone[400] },
  registerLink: { color: COLORS.gallery[400], fontWeight: '700' },
});
