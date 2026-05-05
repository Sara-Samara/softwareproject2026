import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, RADIUS } from '@/utils/constants';
import { useMyOrders } from '@/hooks/index';
import { formatPrice, formatDate } from '@/utils/helpers';
import { LoadingSpinner, EmptyState } from '@/components/common/ThemedView';
import type { Order } from '@/types';

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, { bg: string; text: string }> = {
    completed: { bg: 'rgba(34,197,94,0.15)', text: '#22c55e' },
    pending: { bg: 'rgba(245,158,11,0.15)', text: '#f59e0b' },
    failed: { bg: 'rgba(239,68,68,0.15)', text: '#ef4444' },
  };
  const c = colors[status] ?? colors.completed;
  return (
    <View style={[styles.statusBadge, { backgroundColor: c.bg }]}>
      <Text style={[styles.statusText, { color: c.text }]}>{status}</Text>
    </View>
  );
}

function OrderCard({ order }: { order: Order }) {
  const router = useRouter();
  const previewItem = order.items[0];

  return (
    <TouchableOpacity
      onPress={() => router.push(`/orders/${order.id}`)}
      style={styles.orderCard}
      activeOpacity={0.85}
    >
      {previewItem && (
        <Image source={{ uri: previewItem.imageUrl }} style={styles.orderImage} />
      )}
      <View style={styles.orderInfo}>
        <View style={styles.orderTop}>
          <Text style={styles.orderId}>#{order.id.slice(0, 8).toUpperCase()}</Text>
          <StatusBadge status={order.status} />
        </View>
        <Text style={styles.orderItems}>
          {order.items.length} item{order.items.length !== 1 ? 's' : ''}
          {order.items.length > 1 && ` · ${previewItem?.title} +${order.items.length - 1} more`}
        </Text>
        <View style={styles.orderBottom}>
          <Text style={styles.orderDate}>{formatDate(order.createdAt)}</Text>
          <Text style={styles.orderTotal}>{formatPrice(order.totalAmount)}</Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color={COLORS.stone[600]} />
    </TouchableOpacity>
  );
}

export default function OrdersScreen() {
  const router = useRouter();
  const { data: orders, isLoading } = useMyOrders();

  const totalSpent = orders?.reduce((s, o) => s + o.totalAmount, 0) ?? 0;

  return (
    <View style={styles.bg}>
      <SafeAreaView style={{ flex: 1 }}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.title}>My Orders</Text>
        </View>

        {/* Summary card */}
        {orders && orders.length > 0 && (
          <View style={styles.summaryCard}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{orders.length}</Text>
              <Text style={styles.summaryLabel}>Orders</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{formatPrice(totalSpent)}</Text>
              <Text style={styles.summaryLabel}>Total Spent</Text>
            </View>
          </View>
        )}

        {isLoading ? (
          <LoadingSpinner message="Loading orders…" />
        ) : !orders?.length ? (
          <EmptyState
            icon="🧾"
            title="No orders yet"
            subtitle="Artworks you purchase will appear here"
            action={{ label: 'Browse Artworks', onPress: () => router.push('/tabs/search') }}
          />
        ) : (
          <FlatList
            data={orders}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => <OrderCard order={item} />}
            ItemSeparatorComponent={() => <View style={{ height: SPACING.sm }} />}
          />
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, padding: SPACING.md },
  backBtn: { padding: 8 },
  title: { fontSize: FONT_SIZES.xl, fontWeight: '700', color: '#fff' },
  summaryCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    marginHorizontal: SPACING.md, marginBottom: SPACING.md,
    backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, padding: SPACING.md,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
  },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryValue: { fontSize: FONT_SIZES.xl, fontWeight: '800', color: COLORS.gallery[400] },
  summaryLabel: { fontSize: FONT_SIZES.xs, color: COLORS.stone[400], marginTop: 2 },
  summaryDivider: { width: 1, height: 36, backgroundColor: 'rgba(255,255,255,0.1)' },
  list: { paddingHorizontal: SPACING.md, paddingBottom: 32 },
  orderCard: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, padding: SPACING.md,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
  },
  orderImage: { width: 56, height: 56, borderRadius: RADIUS.md, backgroundColor: COLORS.stone[800] },
  orderInfo: { flex: 1, gap: 4 },
  orderTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  orderId: { fontSize: FONT_SIZES.sm, fontWeight: '700', color: '#fff', fontFamily: 'monospace' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full },
  statusText: { fontSize: FONT_SIZES.xs, fontWeight: '600' },
  orderItems: { fontSize: FONT_SIZES.xs, color: COLORS.stone[400] },
  orderBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  orderDate: { fontSize: FONT_SIZES.xs, color: COLORS.stone[500] },
  orderTotal: { fontSize: FONT_SIZES.base, fontWeight: '700', color: COLORS.gallery[400] },
});
