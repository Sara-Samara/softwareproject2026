import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, RADIUS } from '@/utils/constants';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import CartItemComponent from '@/components/cart/CartItem';
import { GradientButton, EmptyState } from '@/components/common/ThemedView';
import { formatPrice } from '@/utils/helpers';
import api from '@/api/axiosInstance';
import Toast from 'react-native-toast-message';
import { Linking } from 'react-native';

export default function CartScreen() {
  const router = useRouter();
  const { items, clearCart, totalPrice } = useCartStore();
  const { user, isAuthenticated } = useAuthStore();
  const [isLoading, setIsLoading] = React.useState(false);

  const subtotal = totalPrice();
  const tax = subtotal * 0.05;
  const total = subtotal + tax;

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }
    setIsLoading(true);
    try {
      const res = await api.post('/api/orders/create-checkout-session', {
        items: items.map((i) => ({
          artworkId: i.artworkId, title: i.title,
          imageUrl: i.imageUrl, price: i.price, quantity: i.quantity,
        })),
        successUrl: 'virtualartgallery://checkout/success',
        cancelUrl: 'virtualartgallery://cart',
      });
      if (res.data?.url) {
        await Linking.openURL(res.data.url);
      }
    } catch (err: any) {
      Toast.show({ type: 'error', text1: 'Checkout failed', text2: err?.response?.data?.error || 'Please try again' });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <View style={styles.bg}>
        <SafeAreaView style={{ flex: 1 }}>
          <View style={styles.header}>
            <Text style={styles.title}>Cart</Text>
          </View>
          <EmptyState
            icon="🔒"
            title="Sign in to view cart"
            subtitle="Please sign in to add items and checkout"
            action={{ label: 'Sign In', onPress: () => router.push('/auth/login') }}
          />
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={styles.bg}>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.header}>
          <Text style={styles.title}>Cart</Text>
          {items.length > 0 && (
            <TouchableOpacity onPress={() => Alert.alert('Clear Cart', 'Remove all items?', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Clear', style: 'destructive', onPress: clearCart },
            ])}>
              <Text style={styles.clearText}>Clear all</Text>
            </TouchableOpacity>
          )}
        </View>

        {items.length === 0 ? (
          <EmptyState
            icon="🛒"
            title="Your cart is empty"
            subtitle="Browse galleries and add artworks you love"
            action={{ label: 'Browse Artworks', onPress: () => router.push('/tabs/search') }}
          />
        ) : (
          <>
            <FlatList
              data={items}
              keyExtractor={(i) => i.artworkId}
              contentContainerStyle={styles.list}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => <CartItemComponent item={item} />}
              ItemSeparatorComponent={() => <View style={{ height: SPACING.sm }} />}
            />
            <View style={styles.summary}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal</Text>
                <Text style={styles.summaryValue}>{formatPrice(subtotal)}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Tax (5%)</Text>
                <Text style={styles.summaryValue}>{formatPrice(tax)}</Text>
              </View>
              <View style={[styles.summaryRow, styles.totalRow]}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>{formatPrice(total)}</Text>
              </View>
              <GradientButton title="Checkout with Stripe" onPress={handleCheckout} loading={isLoading} />
            </View>
          </>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SPACING.md },
  title: { fontSize: FONT_SIZES['2xl'], fontWeight: '800', color: '#fff' },
  clearText: { fontSize: FONT_SIZES.sm, color: COLORS.error, fontWeight: '600' },
  list: { padding: SPACING.md, paddingBottom: 8 },
  summary: {
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
    gap: SPACING.sm,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryLabel: { fontSize: FONT_SIZES.sm, color: COLORS.stone[400] },
  summaryValue: { fontSize: FONT_SIZES.sm, color: '#fff', fontWeight: '600' },
  totalRow: { paddingTop: SPACING.sm, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)' },
  totalLabel: { fontSize: FONT_SIZES.lg, fontWeight: '700', color: '#fff' },
  totalValue: { fontSize: FONT_SIZES.xl, fontWeight: '800', color: COLORS.gallery[400] },
});
