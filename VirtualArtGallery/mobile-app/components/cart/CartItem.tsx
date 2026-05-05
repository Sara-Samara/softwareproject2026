import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, FONT_SIZES, SPACING } from '@/utils/constants';
import { formatPrice } from '@/utils/helpers';
import { useCartStore } from '@/store/cartStore';
import type { CartItem as CartItemType } from '@/types';

const CartItem: React.FC<{ item: CartItemType }> = ({ item }) => {
  const { removeItem, updateQuantity } = useCartStore();

  return (
    <View style={styles.container}>
      <Image source={{ uri: item.imageUrl }} style={styles.image} />
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.artist}>by {item.artistName}</Text>
        <Text style={styles.price}>{formatPrice(item.price)}</Text>
        <View style={styles.qtyRow}>
          <TouchableOpacity onPress={() => updateQuantity(item.artworkId, item.quantity - 1)} style={styles.qtyBtn}>
            <Ionicons name="remove" size={16} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.qty}>{item.quantity}</Text>
          <TouchableOpacity onPress={() => updateQuantity(item.artworkId, item.quantity + 1)} style={styles.qtyBtn}>
            <Ionicons name="add" size={16} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
      <TouchableOpacity onPress={() => removeItem(item.artworkId)} style={styles.removeBtn}>
        <Ionicons name="trash-outline" size={18} color={COLORS.error} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  image: { width: 80, height: 80, borderRadius: RADIUS.lg, backgroundColor: COLORS.stone[800] },
  info: { flex: 1, gap: 3 },
  title: { fontSize: FONT_SIZES.base, fontWeight: '600', color: '#fff' },
  artist: { fontSize: FONT_SIZES.xs, color: COLORS.stone[400] },
  price: { fontSize: FONT_SIZES.sm, fontWeight: '700', color: COLORS.gallery[400] },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginTop: 4 },
  qtyBtn: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 4,
    borderRadius: RADIUS.sm,
  },
  qty: { fontSize: FONT_SIZES.base, fontWeight: '600', color: '#fff', minWidth: 24, textAlign: 'center' },
  removeBtn: { padding: 4, alignSelf: 'flex-start' },
});

export default CartItem;
