import React from 'react';
import { View, Text, Image, StyleSheet, Pressable, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, RADIUS, FONT_SIZES, SPACING } from '@/utils/constants';
import { getAvatarUrl } from '@/utils/helpers';
import type { ArtistGalleryInfo } from '@/types';
import { useToggleFollow, useFollowStatus } from '@/hooks/index';
import { useAuthStore } from '@/store/authStore';

interface GalleryCardProps {
  gallery: ArtistGalleryInfo;
  style?: object;
}

const GalleryCard: React.FC<GalleryCardProps> = ({ gallery, style }) => {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const { data: followStatus } = useFollowStatus(gallery.artistId);
  const { mutate: toggleFollow, isPending } = useToggleFollow();

  const isOwnGallery = user?.id === gallery.artistId;

  const handleFollow = () => {
    if (!isAuthenticated) return;
    toggleFollow(gallery.artistId);
  };

  const featured = gallery.featuredArtworks.slice(0, 3);

  return (
    <Pressable
      onPress={() => router.push(`/gallery/${gallery.artistId}`)}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.92 }, style]}
    >
      {/* Featured artworks mosaic */}
      <View style={styles.mosaic}>
        {featured.length > 0 ? (
          <>
            <Image source={{ uri: featured[0]?.imageUrl }} style={styles.mosaicMain} />
            <View style={styles.mosaicSide}>
              {featured[1] && <Image source={{ uri: featured[1].imageUrl }} style={styles.mosaicSmall} />}
              {featured[2] && <Image source={{ uri: featured[2].imageUrl }} style={styles.mosaicSmall} />}
            </View>
          </>
        ) : (
          <LinearGradient colors={['#1a1a2e', '#0f0f1a']} style={styles.mosaicPlaceholder}>
            <Ionicons name="images-outline" size={36} color={COLORS.stone[600]} />
          </LinearGradient>
        )}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.7)']}
          style={styles.mosaicGradient}
        />
        {/* Artwork count */}
        <View style={styles.artworkCount}>
          <Ionicons name="images" size={12} color="#fff" />
          <Text style={styles.artworkCountText}>{gallery.artworkCount}</Text>
        </View>
      </View>

      {/* Info section */}
      <View style={styles.info}>
        <View style={styles.headerRow}>
          <Image
            source={{ uri: getAvatarUrl(gallery.displayName, gallery.profilePicUrl) }}
            style={styles.avatar}
          />
          <View style={styles.nameBlock}>
            <Text style={styles.galleryName} numberOfLines={1}>
              {gallery.galleryName || gallery.displayName || 'Unnamed Gallery'}
            </Text>
            {gallery.displayName && gallery.galleryName && (
              <Text style={styles.artistName} numberOfLines={1}>by {gallery.displayName}</Text>
            )}
          </View>
          {isAuthenticated && !isOwnGallery && (
            <TouchableOpacity
              onPress={handleFollow}
              disabled={isPending}
              style={[styles.followBtn, followStatus?.isFollowing && styles.followBtnActive]}
              activeOpacity={0.8}
            >
              <Text style={[styles.followBtnText, followStatus?.isFollowing && styles.followBtnTextActive]}>
                {followStatus?.isFollowing ? 'Following' : 'Follow'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {gallery.bio && (
          <Text style={styles.bio} numberOfLines={2}>{gallery.bio}</Text>
        )}

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{gallery.artworkCount}</Text>
            <Text style={styles.statLabel}>Works</Text>
          </View>
          {followStatus && (
            <View style={styles.stat}>
              <Text style={styles.statValue}>{followStatus.followersCount}</Text>
              <Text style={styles.statLabel}>Followers</Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS['2xl'],
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  mosaic: { height: 150, flexDirection: 'row', position: 'relative' },
  mosaicMain: { flex: 2, height: 150 },
  mosaicSide: { flex: 1, height: 150 },
  mosaicSmall: { flex: 1, width: '100%' },
  mosaicPlaceholder: { flex: 1, height: 150, alignItems: 'center', justifyContent: 'center' },
  mosaicGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 60 },
  artworkCount: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  artworkCountText: { color: '#fff', fontSize: FONT_SIZES.xs, fontWeight: '600' },
  info: { padding: SPACING.md },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.sm },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: COLORS.stone[700] },
  nameBlock: { flex: 1 },
  galleryName: { fontSize: FONT_SIZES.base, fontWeight: '700', color: '#fff' },
  artistName: { fontSize: FONT_SIZES.xs, color: COLORS.stone[400], marginTop: 1 },
  followBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1.5,
    borderColor: COLORS.gallery[500],
  },
  followBtnActive: { backgroundColor: COLORS.gallery[600], borderColor: COLORS.gallery[600] },
  followBtnText: { fontSize: FONT_SIZES.xs, fontWeight: '700', color: COLORS.gallery[400] },
  followBtnTextActive: { color: '#fff' },
  bio: { fontSize: FONT_SIZES.sm, color: COLORS.stone[400], lineHeight: 20, marginBottom: SPACING.sm },
  statsRow: { flexDirection: 'row', gap: SPACING.lg },
  stat: { alignItems: 'center' },
  statValue: { fontSize: FONT_SIZES.md, fontWeight: '700', color: '#fff' },
  statLabel: { fontSize: FONT_SIZES.xs, color: COLORS.stone[400] },
});

export default GalleryCard;
