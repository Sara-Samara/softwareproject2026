import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Image, TouchableOpacity,
  TextInput, FlatList, Modal, Alert, Dimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import StarRating from 'react-native-star-rating-widget';
import { COLORS, SPACING, FONT_SIZES, RADIUS } from '@/utils/constants';
import { formatPrice, formatDate, formatRelativeTime, getAvatarUrl, getArtworkTypeIcon } from '@/utils/helpers';
import { useArtwork } from '@/hooks/useArtworks';
import {
  useLikeStatus, useToggleLike, useArtworkReviews, useCreateReview,
  useToggleFollow, useFollowStatus,
} from '@/hooks/index';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { useRecentlyViewedStore } from '@/store/recentlyViewedStore';
import { GradientButton, OutlineButton, LoadingSpinner, Card } from '@/components/common/ThemedView';
import Toast from 'react-native-toast-message';

const { width } = Dimensions.get('window');

export default function ArtworkDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const { addItem } = useCartStore();
  const { addItem: addRecentlyViewed } = useRecentlyViewedStore();

  const { data: artwork, isLoading } = useArtwork(id!);
  const { data: likeStatus } = useLikeStatus(id!);
  const { mutate: toggleLike } = useToggleLike();
  const { data: reviews } = useArtworkReviews(id!);
  const { mutate: createReview, isPending: submittingReview } = useCreateReview();
  const { data: followStatus } = useFollowStatus(artwork?.artistId || '');
  const { mutate: toggleFollow } = useToggleFollow();

  const [showReviewModal, setShowReviewModal] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [imageZoomed, setImageZoomed] = useState(false);

  useEffect(() => {
    if (artwork) addRecentlyViewed(artwork);
  }, [artwork]);

  const handleAddToCart = () => {
    if (!artwork?.price) return;
    addItem({
      artworkId: artwork.id,
      title: artwork.title,
      imageUrl: artwork.imageUrl,
      artistName: artwork.artistName || '',
      price: artwork.price,
    });
    Toast.show({ type: 'success', text1: 'Added to cart!' });
  };

  const handleSubmitReview = () => {
    if (!id) return;
    createReview(
      { artworkId: id, rating, comment: comment.trim() || undefined },
      {
        onSuccess: () => {
          setShowReviewModal(false);
          setRating(5);
          setComment('');
        },
      }
    );
  };

  const avgRating = reviews?.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : 0;

  if (isLoading) return <LoadingSpinner message="Loading artwork…" />;
  if (!artwork) return null;

  const isOwner = user?.id === artwork.artistId;

  return (
    <View style={styles.bg}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
          {/* Back button overlay */}
          <View style={styles.backRow}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={22} color="#fff" />
            </TouchableOpacity>
            <View style={styles.actionBtns}>
              <TouchableOpacity
                onPress={() => !isAuthenticated
                  ? Toast.show({ type: 'info', text1: 'Sign in to like' })
                  : toggleLike(artwork.id)
                }
                style={styles.actionBtn}
              >
                <Ionicons
                  name={likeStatus?.isLiked ? 'heart' : 'heart-outline'}
                  size={22}
                  color={likeStatus?.isLiked ? '#ef4444' : '#fff'}
                />
              </TouchableOpacity>
                {isOwner && (
                  <TouchableOpacity
                    onPress={() => router.push(`/artist/upload?edit=${artwork.id}`)}
                    style={styles.actionBtn}
                  >
                    <Ionicons name="create-outline" size={22} color="#fff" />
                  </TouchableOpacity>
                )}
            </View>
          </View>

          {/* Main Image */}
          <TouchableOpacity activeOpacity={0.95} onPress={() => setImageZoomed(true)}>
            <Image source={{ uri: artwork.imageUrl }} style={styles.mainImage} resizeMode="cover" />
          </TouchableOpacity>

          <View style={styles.content}>
            {/* Title & type */}
            <View style={styles.titleRow}>
              <View style={styles.titleBlock}>
                <Text style={styles.title}>{artwork.title}</Text>
                <View style={styles.typeTag}>
                  <Text style={styles.typeTagText}>
                    {getArtworkTypeIcon(artwork.artworkType)} {artwork.artworkType}
                  </Text>
                </View>
              </View>
              {artwork.price && (
                <Text style={styles.price}>{formatPrice(artwork.price)}</Text>
              )}
            </View>

            {/* Stats row */}
            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Ionicons name="heart" size={15} color="#ef4444" />
                <Text style={styles.statText}>{likeStatus?.likesCount ?? 0} likes</Text>
              </View>
              {reviews && reviews.length > 0 && (
                <View style={styles.stat}>
                  <Ionicons name="star" size={15} color={COLORS.gold} />
                  <Text style={styles.statText}>{avgRating.toFixed(1)} ({reviews.length})</Text>
                </View>
              )}
              <Text style={styles.dateAdded}>{formatDate(artwork.createdAt)}</Text>
            </View>

            {/* Artist Card */}
            <TouchableOpacity
              onPress={() => router.push(`/gallery/${artwork.artistId}`)}
              style={styles.artistCard}
              activeOpacity={0.85}
            >
              <Image
                source={{ uri: getAvatarUrl(artwork.artistName) }}
                style={styles.artistAvatar}
              />
              <View style={styles.artistInfo}>
                <Text style={styles.artistLabel}>Artist</Text>
                <Text style={styles.artistName}>{artwork.artistName || 'Unknown'}</Text>
                {followStatus && (
                  <Text style={styles.followerCount}>{followStatus.followersCount} followers</Text>
                )}
              </View>
              {isAuthenticated && !isOwner && (
                <TouchableOpacity
                  onPress={() => toggleFollow(artwork.artistId)}
                  style={[styles.followBtn, followStatus?.isFollowing && styles.followBtnActive]}
                >
                  <Text style={[styles.followBtnText, followStatus?.isFollowing && styles.followBtnTextActive]}>
                    {followStatus?.isFollowing ? 'Following' : 'Follow'}
                  </Text>
                </TouchableOpacity>
              )}
            </TouchableOpacity>

            {/* Description */}
            {artwork.description && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>About</Text>
                <Text style={styles.description}>{artwork.description}</Text>
              </View>
            )}

            {/* Details Grid */}
            <View style={styles.detailsGrid}>
              {artwork.dimensions && (
                <View style={styles.detailItem}>
                  <Ionicons name="resize-outline" size={16} color={COLORS.gallery[400]} />
                  <View>
                    <Text style={styles.detailLabel}>Dimensions</Text>
                    <Text style={styles.detailValue}>{artwork.dimensions}</Text>
                  </View>
                </View>
              )}
              {artwork.materials && (
                <View style={styles.detailItem}>
                  <Ionicons name="color-palette-outline" size={16} color={COLORS.gallery[400]} />
                  <View>
                    <Text style={styles.detailLabel}>Materials</Text>
                    <Text style={styles.detailValue}>{artwork.materials}</Text>
                  </View>
                </View>
              )}
              {artwork.year && (
                <View style={styles.detailItem}>
                  <Ionicons name="calendar-outline" size={16} color={COLORS.gallery[400]} />
                  <View>
                    <Text style={styles.detailLabel}>Year</Text>
                    <Text style={styles.detailValue}>{artwork.year}</Text>
                  </View>
                </View>
              )}
            </View>

            {/* Reviews */}
            <View style={styles.section}>
              <View style={styles.reviewsHeader}>
                <Text style={styles.sectionTitle}>Reviews ({reviews?.length ?? 0})</Text>
                {isAuthenticated && !isOwner && (
                  <TouchableOpacity onPress={() => setShowReviewModal(true)} style={styles.addReviewBtn}>
                    <Ionicons name="add" size={16} color={COLORS.gallery[300]} />
                    <Text style={styles.addReviewText}>Add Review</Text>
                  </TouchableOpacity>
                )}
              </View>

              {reviews?.length === 0 ? (
                <View style={styles.noReviews}>
                  <Text style={styles.noReviewsText}>No reviews yet. Be the first!</Text>
                </View>
              ) : (
                reviews?.map((review) => (
                  <View key={review.id} style={styles.reviewCard}>
                    <View style={styles.reviewHeader}>
                      <Image source={{ uri: getAvatarUrl(review.userName, review.userAvatar) }} style={styles.reviewAvatar} />
                      <View style={styles.reviewMeta}>
                        <Text style={styles.reviewUser}>{review.userName}</Text>
                        <Text style={styles.reviewDate}>{formatRelativeTime(review.createdAt)}</Text>
                      </View>
                      <View style={styles.reviewRating}>
                        {[1,2,3,4,5].map((s) => (
                          <Ionicons key={s} name="star" size={12}
                            color={s <= review.rating ? COLORS.gold : COLORS.stone[700]} />
                        ))}
                      </View>
                    </View>
                    {review.comment && <Text style={styles.reviewComment}>{review.comment}</Text>}
                  </View>
                ))
              )}
            </View>
          </View>
        </ScrollView>

        {/* Bottom CTA */}
        {artwork.price && !isOwner && (
          <View style={styles.bottomBar}>
            <View>
              <Text style={styles.bottomLabel}>Price</Text>
              <Text style={styles.bottomPrice}>{formatPrice(artwork.price)}</Text>
            </View>
            <GradientButton title="Add to Cart" onPress={handleAddToCart} style={{ flex: 1, maxWidth: 180 }} />
          </View>
        )}
      </SafeAreaView>

      {/* Zoomed image modal */}
      <Modal visible={imageZoomed} animationType="fade" onRequestClose={() => setImageZoomed(false)}>
        <View style={styles.zoomModal}>
          <TouchableOpacity onPress={() => setImageZoomed(false)} style={styles.zoomClose}>
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>
          <Image source={{ uri: artwork.imageUrl }} style={styles.zoomedImage} resizeMode="contain" />
        </View>
      </Modal>

      {/* Review Modal */}
      <Modal visible={showReviewModal} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.reviewModal}>
          <View style={styles.reviewModalHeader}>
            <Text style={styles.reviewModalTitle}>Write a Review</Text>
            <TouchableOpacity onPress={() => setShowReviewModal(false)}>
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
          <View style={styles.reviewModalContent}>
            <Text style={styles.ratingLabel}>Your Rating</Text>
            <StarRating
              rating={rating}
              onChange={setRating}
              color={COLORS.gold}
              starSize={36}
              style={{ marginBottom: SPACING.lg }}
            />
            <Text style={styles.commentLabel}>Comment (optional)</Text>
            <TextInput
              style={styles.commentInput}
              value={comment}
              onChangeText={setComment}
              placeholder="Share your thoughts about this artwork…"
              placeholderTextColor={COLORS.stone[500]}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
            <GradientButton
              title="Submit Review"
              onPress={handleSubmitReview}
              loading={submittingReview}
              disabled={rating === 0}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: COLORS.background },
  backRow: {
    position: 'absolute', top: 50, left: 0, right: 0,
    flexDirection: 'row', justifyContent: 'space-between',
    paddingHorizontal: SPACING.md, zIndex: 10,
  },
  backBtn: { backgroundColor: 'rgba(0,0,0,0.5)', padding: 10, borderRadius: RADIUS.full },
  actionBtns: { flexDirection: 'row', gap: SPACING.sm },
  actionBtn: { backgroundColor: 'rgba(0,0,0,0.5)', padding: 10, borderRadius: RADIUS.full },
  mainImage: { width, height: width * 0.75, backgroundColor: COLORS.stone[800] },
  content: { padding: SPACING.md, gap: SPACING.lg },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: SPACING.md },
  titleBlock: { flex: 1 },
  title: { fontSize: FONT_SIZES['2xl'], fontWeight: '800', color: '#fff', marginBottom: 6 },
  typeTag: {
    alignSelf: 'flex-start', backgroundColor: 'rgba(139,92,246,0.15)',
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: RADIUS.full, borderWidth: 1, borderColor: 'rgba(139,92,246,0.3)',
  },
  typeTagText: { fontSize: FONT_SIZES.xs, color: COLORS.gallery[300], fontWeight: '600' },
  price: { fontSize: FONT_SIZES['2xl'], fontWeight: '800', color: COLORS.gallery[400] },
  statsRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.lg },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  statText: { fontSize: FONT_SIZES.sm, color: COLORS.stone[300] },
  dateAdded: { fontSize: FONT_SIZES.xs, color: COLORS.stone[500], marginLeft: 'auto' },
  artistCard: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    backgroundColor: COLORS.surface, borderRadius: RADIUS.xl,
    padding: SPACING.md, borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
  },
  artistAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.stone[700] },
  artistInfo: { flex: 1 },
  artistLabel: { fontSize: FONT_SIZES.xs, color: COLORS.stone[500] },
  artistName: { fontSize: FONT_SIZES.base, fontWeight: '700', color: '#fff' },
  followerCount: { fontSize: FONT_SIZES.xs, color: COLORS.stone[400], marginTop: 1 },
  followBtn: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: RADIUS.full,
    borderWidth: 1.5, borderColor: COLORS.gallery[500],
  },
  followBtnActive: { backgroundColor: COLORS.gallery[600], borderColor: COLORS.gallery[600] },
  followBtnText: { fontSize: FONT_SIZES.xs, fontWeight: '700', color: COLORS.gallery[400] },
  followBtnTextActive: { color: '#fff' },
  section: { gap: SPACING.sm },
  sectionTitle: { fontSize: FONT_SIZES.lg, fontWeight: '700', color: '#fff' },
  description: { fontSize: FONT_SIZES.base, color: COLORS.stone[300], lineHeight: 24 },
  detailsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  detailItem: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg,
    padding: SPACING.md, flex: 1, minWidth: '45%',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
  },
  detailLabel: { fontSize: FONT_SIZES.xs, color: COLORS.stone[400] },
  detailValue: { fontSize: FONT_SIZES.sm, fontWeight: '600', color: '#fff', marginTop: 2 },
  reviewsHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  addReviewBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(139,92,246,0.15)', paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: RADIUS.full, borderWidth: 1, borderColor: 'rgba(139,92,246,0.3)',
  },
  addReviewText: { fontSize: FONT_SIZES.xs, color: COLORS.gallery[300], fontWeight: '600' },
  noReviews: { padding: SPACING.lg, alignItems: 'center' },
  noReviewsText: { color: COLORS.stone[400], fontSize: FONT_SIZES.sm },
  reviewCard: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.md,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)', gap: SPACING.sm,
  },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  reviewAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.stone[700] },
  reviewMeta: { flex: 1 },
  reviewUser: { fontSize: FONT_SIZES.sm, fontWeight: '600', color: '#fff' },
  reviewDate: { fontSize: FONT_SIZES.xs, color: COLORS.stone[400] },
  reviewRating: { flexDirection: 'row', gap: 2 },
  reviewComment: { fontSize: FONT_SIZES.sm, color: COLORS.stone[300], lineHeight: 20 },
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    gap: SPACING.md, padding: SPACING.md,
    backgroundColor: COLORS.surface, borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  bottomLabel: { fontSize: FONT_SIZES.xs, color: COLORS.stone[400] },
  bottomPrice: { fontSize: FONT_SIZES.xl, fontWeight: '800', color: COLORS.gallery[400] },
  zoomModal: { flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' },
  zoomClose: { position: 'absolute', top: 60, right: 20, zIndex: 10, padding: 8 },
  zoomedImage: { width, height: '80%' },
  reviewModal: { flex: 1, backgroundColor: COLORS.background },
  reviewModalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: SPACING.lg, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  reviewModalTitle: { fontSize: FONT_SIZES.xl, fontWeight: '700', color: '#fff' },
  reviewModalContent: { padding: SPACING.lg, gap: SPACING.md },
  ratingLabel: { fontSize: FONT_SIZES.base, fontWeight: '600', color: COLORS.stone[200] },
  commentLabel: { fontSize: FONT_SIZES.sm, fontWeight: '600', color: COLORS.stone[200] },
  commentInput: {
    backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: RADIUS.lg,
    padding: SPACING.md, color: '#fff', fontSize: FONT_SIZES.base,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', minHeight: 120,
  },
});
