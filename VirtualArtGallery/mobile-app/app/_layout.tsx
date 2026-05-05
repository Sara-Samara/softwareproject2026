import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
    },
  },
});

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="auth" />
            <Stack.Screen name="tabs" />
            <Stack.Screen name="artist" />
            <Stack.Screen name="artwork/[id]" options={{ presentation: 'card' }} />
            <Stack.Screen name="gallery/[artistId]" options={{ presentation: 'card' }} />
            <Stack.Screen name="cart/index" options={{ presentation: 'modal' }} />
            <Stack.Screen name="notifications/index" options={{ presentation: 'modal' }} />
            <Stack.Screen name="orders/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="orders/[orderId]" options={{ presentation: 'card' }} />
            <Stack.Screen name="collections/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="collections/[id]" options={{ presentation: 'card' }} />
            <Stack.Screen name="activity/index" options={{ presentation: 'card' }} />
          </Stack>
          <Toast />
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
