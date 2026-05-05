import React from 'react';
import { View, Text, ScrollView, StyleSheet, Image, TouchableOpacity, Linking } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, RADIUS } from '@/utils/constants';
import { useOrder } from '@/hooks/index';
import { formatPrice, formatDate } from '@/utils/helpers';
import { LoadingSpinner } from '@/components/common/ThemedView';
import { API_BASE_URL } from '@/utils/constants';
import { useAuthStore } from '@/store/authStore';

export default function OrderDetailScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const router = useRouter();
  const { accessToken } = useAuthStore();
  const { data: order, isLoading } = useOrder(orderId!);

  const handleViewInvoice = async () => {
    const url = `${API_BASE_URL}/api/orders/${orderId}/invoice`;
    Linking.openURL(url);
  };

  if (isLoading) return <LoadingSpinner message="Loading order…" />;
  if (!order) return null;

  const subtotal = order.items.reduce((s, i) => s + i.price * i.quantity, 0);
  const tax = subtotal * 0.05;

  return (
    <View style={styles.bg}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={22} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.title}>Order Details</Text>
            <TouchableOpacity onPress={handleViewInvoice} style={styles.invoiceBtn}>
              <Ionicons name="document-text-outline" size={20} color={COLORS.gallery[400]} />
            </TouchableOpacity>
          </View>

          {/* Order Info */}
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Order ID</Text>
              <Text style={styles.infoValueMono}>#{order.id.slice(0, 8).toUpperCase()}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Date</Text>
              <Text style={styles.infoValue}>{formatDate(order.createdAt)}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Status</Text>
              <View style={[styles.statusBadge, {
                backgroundColor: order.status === 'completed' ? 'rgba(34,197,94,0.15)' : 'rgba(245,158,11,0.15)'
              }]}>
                <Text style={[styles.statusText, {
                  color: order.status === 'completed' ? '#22c55e' : '#f59e0b'
                }]}>{order.status}</Text>
              </View>
            </View>
          </View>

          {/* Items */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Items ({order.items.length})</Text>
            {order.items.map((item) => (
              <TouchableOpacity
                key={item.id}
                onPress={() => router.push(`/artwork/${item.artworkId}`)}
                style={styles.itemCard}
                activeOpacity={0.85}
              >
                <Image source={{ uri: item.imageUrl }} style={styles.itemImage} />
                <View style={styles.itemInfo}>
                  <Text style={styles.itemTitle} numberOfLines={2}>{item.title}</Text>
                  <Text style={styles.itemArtist}>by {item.artistName}</Text>
                  <View style={styles.itemPriceRow}>
                    <Text style={styles.itemPrice}>{formatPrice(item.price)}</Text>
                    <Text style={styles.itemQty}>× {item.quantity}</Text>
                    <Text style={styles.itemTotal}>{formatPrice(item.price * item.quantity)}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Summary */}
          <View style={styles.summaryCard}>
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
              <Text style={styles.totalValue}>{formatPrice(order.totalAmount)}</Text>
            </View>
          </View>

          {/* View Invoice */}
          <TouchableOpacity onPress={handleViewInvoice} style={styles.invoiceFullBtn}>
            <Ionicons name="document-text-outline" size={18} color="#fff" />
            <Text style={styles.invoiceFullText}>View Invoice</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SPACING.md },
  backBtn: { padding: 8 },
  title: { fontSize: FONT_SIZES.xl, fontWeight: '700', color: '#fff' },
  invoiceBtn: { padding: 8 },
  infoCard: {
    marginHorizontal: SPACING.md, backgroundColor: COLORS.surface, borderRadius: RADIUS.xl,
    padding: SPACING.md, gap: SPACING.sm, borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
    marginBottom: SPACING.lg,
  },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  infoLabel: { fontSize: FONT_SIZES.sm, color: COLORS.stone[400] },
  infoValue: { fontSize: FONT_SIZES.sm, color: '#fff', fontWeight: '600' },
  infoValueMono: { fontSize: FONT_SIZES.sm, color: '#fff', fontWeight: '700', fontFamily: 'monospace' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full },
  statusText: { fontSize: FONT_SIZES.xs, fontWeight: '700' },
  section: { paddingHorizontal: SPACING.md, marginBottom: SPACING.lg, gap: SPACING.sm },
  sectionTitle: { fontSize: FONT_SIZES.lg, fontWeight: '700', color: '#fff', marginBottom: 4 },
  itemCard: {
    flexDirection: 'row', gap: SPACING.md, backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl, padding: SPACING.md,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
  },
  itemImage: { width: 72, height: 72, borderRadius: RADIUS.md, backgroundColor: COLORS.stone[800] },
  itemInfo: { flex: 1, gap: 3 },
  itemTitle: { fontSize: FONT_SIZES.sm, fontWeight: '600', color: '#fff' },
  itemArtist: { fontSize: FONT_SIZES.xs, color: COLORS.stone[400] },
  itemPriceRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  itemPrice: { fontSize: FONT_SIZES.sm, color: COLORS.stone[300] },
  itemQty: { fontSize: FONT_SIZES.xs, color: COLORS.stone[500] },
  itemTotal: { fontSize: FONT_SIZES.sm, fontWeight: '700', color: COLORS.gallery[400], marginLeft: 'auto' },
  summaryCard: {
    marginHorizontal: SPACING.md, backgroundColor: COLORS.surface, borderRadius: RADIUS.xl,
    padding: SPACING.md, gap: SPACING.sm, borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
    marginBottom: SPACING.md,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryLabel: { fontSize: FONT_SIZES.sm, color: COLORS.stone[400] },
  summaryValue: { fontSize: FONT_SIZES.sm, color: '#fff', fontWeight: '600' },
  totalRow: { paddingTop: SPACING.sm, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)', marginTop: 4 },
  totalLabel: { fontSize: FONT_SIZES.lg, fontWeight: '700', color: '#fff' },
  totalValue: { fontSize: FONT_SIZES.xl, fontWeight: '800', color: COLORS.gallery[400] },
  invoiceFullBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    marginHorizontal: SPACING.md, backgroundColor: COLORS.gallery[700],
    borderRadius: RADIUS.xl, paddingVertical: 14,
  },
  invoiceFullText: { color: '#fff', fontWeight: '700', fontSize: FONT_SIZES.base },
});
