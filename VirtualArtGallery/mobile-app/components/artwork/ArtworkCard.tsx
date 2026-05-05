import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, FONT_SIZES, SPACING } from '@/utils/constants';
import { formatPrice, getArtworkTypeIcon } from '@/utils/helpers';
import type { Artwork } from '@/types';
import { useToggleLike, useLikeStatus } from '@/hooks/index';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import Toast from 'react-native-toast-message';

interface ArtworkCardProps {
  artwork: Artwork;
  style?: object;
  compact?: boolean;
}

const ArtworkCard: React.FC<ArtworkCardProps> = ({ artwork, style, compact }) => {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const { addItem } = useCartStore();
  const { data: likeStatus } = useLikeStatus(artwork.id);
  const { mutate: toggleLike } = useToggleLike();

  const handleLike = () => {
    if (!isAuthenticated) {
      Toast.show({ type: 'info', text1: 'Login required', text2: 'Please login to like artworks' });
      return;
    }
    toggleLike(artwork.id);
  };

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      Toast.show({ type: 'info', text1: 'Login required', text2: 'Please login to add to cart' });
      return;
    }
    if (!artwork.price) {
      Toast.show({ type: 'info', text1: 'Not for sale', text2: 'This artwork is not available for purchase' });
      return;
    }
    addItem({
      artworkId: artwork.id,
      title: artwork.title,
      imageUrl: artwork.imageUrl,
      artistName: artwork.artistName || 'Unknown Artist',
      price: artwork.price,
    });
    Toast.show({ type: 'success', text1: 'Added to cart!' });
  };

  if (compact) {
    return (
      <Pressable
        onPress={() => router.push(`/artwork/${artwork.id}`)}
        style={({ pressed }) => [styles.compactCard, pressed && { opacity: 0.85 }, style]}
      >
        <Image source={{ uri: artwork.imageUrl }} style={styles.compactImage} />
        <View style={styles.compactInfo}>
          <Text style={styles.compactTitle} numberOfLines={1}>{artwork.title}</Text>
          {artwork.price && <Text style={styles.compactPrice}>{formatPrice(artwork.price)}</Text>}
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={() => router.push(`/artwork/${artwork.id}`)}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }, style]}
    >
      {/* Image */}
      <View style={styles.imageContainer}>
        <Image source={{ uri: artwork.imageUrl }} style={styles.image} resizeMode="cover" />
        <View style={styles.imageOverlay}>
          <View style={styles.typeTag}>
            <Text style={styles.typeTagText}>
              {getArtworkTypeIcon(artwork.artworkType)} {artwork.artworkType}
            </Text>
          </View>
          {!artwork.isPublished && (
            <View style={styles.draftTag}>
              <Text style={styles.draftTagText}>Draft</Text>
            </View>
          )}
        </View>
        <TouchableOpacity onPress={handleLike} style={styles.likeBtn} activeOpacity={0.8}>
          <Ionicons
            name={likeStatus?.isLiked ? 'heart' : 'heart-outline'}
            size={20}
            color={likeStatus?.isLiked ? '#ef4444' : '#fff'}
          />
        </TouchableOpacity>
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>{artwork.title}</Text>
        {artwork.artistName && (
          <Text style={styles.artist} numberOfLines={1}>by {artwork.artistName}</Text>
        )}

        <View style={styles.footer}>
          <View style={styles.stats}>
            <View style={styles.stat}>
              <Ionicons name="heart" size={12} color={COLORS.stone[400]} />
              <Text style={styles.statText}>{likeStatus?.likesCount ?? 0}</Text>
            </View>
            {artwork.year && (
              <View style={styles.stat}>
                <Ionicons name="calendar-outline" size={12} color={COLORS.stone[400]} />
                <Text style={styles.statText}>{artwork.year}</Text>
              </View>
            )}
          </View>
          <View style={styles.priceRow}>
            {artwork.price ? (
              <>
                <Text style={styles.price}>{formatPrice(artwork.price)}</Text>
                <TouchableOpacity onPress={handleAddToCart} style={styles.cartBtn} activeOpacity={0.8}>
                  <Ionicons name="cart-outline" size={14} color="#fff" />
                </TouchableOpacity>
              </>
            ) : (
              <Text style={styles.nfs}>NFS</Text>
            )}
          </View>
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  imageContainer: { position: 'relative' },
  image: { width: '100%', height: 200, backgroundColor: COLORS.stone[800] },
  imageOverlay: {
    position: 'absolute',
    top: 10,
    left: 10,
    flexDirection: 'row',
    gap: 6,
  },
  typeTag: {
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    backdropFilter: 'blur(4px)',
  },
  typeTagText: { color: '#fff', fontSize: FONT_SIZES.xs, fontWeight: '600' },
  draftTag: {
    backgroundColor: 'rgba(245,158,11,0.8)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  draftTagText: { color: '#fff', fontSize: FONT_SIZES.xs, fontWeight: '700' },
  likeBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.45)',
    padding: 8,
    borderRadius: RADIUS.full,
  },
  info: { padding: SPACING.md },
  title: { fontSize: FONT_SIZES.md, fontWeight: '700', color: '#fff', marginBottom: 3 },
  artist: { fontSize: FONT_SIZES.sm, color: COLORS.stone[400], marginBottom: SPACING.sm },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stats: { flexDirection: 'row', gap: SPACING.sm },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statText: { fontSize: FONT_SIZES.xs, color: COLORS.stone[400] },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  price: { fontSize: FONT_SIZES.base, fontWeight: '700', color: COLORS.gallery[400] },
  nfs: { fontSize: FONT_SIZES.xs, color: COLORS.stone[500], fontStyle: 'italic' },
  cartBtn: {
    backgroundColor: COLORS.gallery[600],
    padding: 7,
    borderRadius: RADIUS.md,
  },
  // Compact
  compactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  compactImage: { width: 64, height: 64, backgroundColor: COLORS.stone[800] },
  compactInfo: { flex: 1, padding: SPACING.md },
  compactTitle: { fontSize: FONT_SIZES.sm, fontWeight: '600', color: '#fff' },
  compactPrice: { fontSize: FONT_SIZES.xs, color: COLORS.gallery[400], marginTop: 3 },
});

export default ArtworkCard;
