import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import Toast from 'react-native-toast-message';
import { authApi } from '@/api/auth.api';
import { useAuthStore } from '@/store/authStore';
import type { LoginRequest, RegisterRequest, UpdateProfileRequest } from '@/types';

export const useLogin = () => {
  const { setAuth } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: (data: LoginRequest) => authApi.login(data),
    onSuccess: (data) => {
      setAuth(data.user, data.accessToken, data.refreshToken);
      Toast.show({ type: 'success', text1: 'Welcome back!', text2: `Hello, ${data.user.displayName}` });
      if (data.user.userType === 'Artist') {
        router.replace('/artist/dashboard');
      } else {
        router.replace('/tabs/home');
      }
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Login failed',
        text2: error?.response?.data?.error || 'Invalid email or password',
      });
    },
  });
};

export const useRegister = () => {
  const { setAuth } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: (data: RegisterRequest) => authApi.register(data),
    onSuccess: (data) => {
      setAuth(data.user, data.accessToken, data.refreshToken);
      Toast.show({ type: 'success', text1: 'Account created!', text2: 'Welcome to Virtual Art Gallery' });
      if (data.user.userType === 'Artist') {
        router.replace('/artist/dashboard');
      } else {
        router.replace('/tabs/home');
      }
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Registration failed',
        text2: error?.response?.data?.error || 'Something went wrong',
      });
    },
  });
};

export const useLogout = () => {
  const { logout } = useAuthStore();
  const queryClient = useQueryClient();
  const router = useRouter();

  return () => {
    logout();
    queryClient.clear();
    router.replace('/auth/login');
    Toast.show({ type: 'success', text1: 'Logged out', text2: 'See you soon!' });
  };
};

export const useProfile = () => {
  const { isAuthenticated } = useAuthStore();
  return useQuery({
    queryKey: ['profile'],
    queryFn: authApi.getProfile,
    enabled: isAuthenticated,
  });
};

export const useUpdateProfile = () => {
  const { setUser } = useAuthStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateProfileRequest) => authApi.updateProfile(data),
    onSuccess: (data) => {
      setUser(data);
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      Toast.show({ type: 'success', text1: 'Profile updated!' });
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Update failed',
        text2: error?.response?.data?.error || 'Something went wrong',
      });
    },
  });
};

export const useUpdateProfilePicture = () => {
  const { setUser } = useAuthStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData: FormData) => authApi.updateProfilePicture(formData),
    onSuccess: (data) => {
      setUser(data);
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      Toast.show({ type: 'success', text1: 'Profile picture updated!' });
    },
    onError: () => {
      Toast.show({ type: 'error', text1: 'Upload failed', text2: 'Please try again' });
    },
  });
};

export const useForgotPassword = () =>
  useMutation({
    mutationFn: (email: string) => authApi.forgotPassword(email),
    onSuccess: () => {
      Toast.show({ type: 'success', text1: 'Email sent!', text2: 'Check your inbox for a reset link' });
    },
    onError: () => {
      Toast.show({ type: 'error', text1: 'Failed to send email' });
    },
  });
