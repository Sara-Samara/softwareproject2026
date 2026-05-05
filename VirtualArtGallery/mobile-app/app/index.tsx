import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthStore } from '@/store/authStore';
import { COLORS } from '@/utils/constants';

export default function Index() {
  const { isAuthenticated, user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (isAuthenticated && user) {
        if (user.userType === 'Artist') {
          router.replace('/artist/dashboard');
        } else {
          router.replace('/tabs/home');
        }
      } else {
        router.replace('/auth/login');
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [isAuthenticated, user]);

  return (
    <LinearGradient colors={['#0f0f1a', '#1a1a2e', '#0f0f1a']} style={styles.container}>
      <ActivityIndicator color={COLORS.gallery[400]} size="large" />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
