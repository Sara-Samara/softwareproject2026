import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Image, TouchableOpacity,
  FlatList, Dimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, FONT_SIZES, RADIUS } from '@/utils/constants';
import { useArtistGallery, useArtistArtworks, useFollowStatus, useToggleFollow, useArtistStats, useUserBadges } from '@/hooks/index';
import { useAuthStore } from '@/store/authStore';
import { getAvatarUrl, formatDate, getBadgeConfig } from '@/utils/helpers';
import ArtworkCard from '@/components/artwork/ArtworkCard';
import { LoadingSpinner, EmptyState } from '@/components/common/ThemedView';
import Toast from 'react-native-toast-message';

const { width } = Dimensions.get('window');

export default function GalleryScreen() {
  const { artistId } = useLocalSearchParams<{ artistId: string }>();
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();

  const { data: gallery, isLoading: loadingGallery } = useArtistGallery(artistId!);
  const { data: artworks, isLoading: loadingArtworks } = useArtistArtworks(artistId!);
  const { data: followStatus } = useFollowStatus(artistId!);
  const { mutate: toggleFollow, isPending: followPending } = useToggleFollow();
  const { data: stats } = useArtistStats(artistId!);
  const { data: badges } = useUserBadges(artistId!);

  const isOwner = user?.id === artistId;

  if (loadingGallery) return <LoadingSpinner message="Loading gallery…" />;
  if (!gallery) return null;

  const handleFollow = () => {
    if (!isAuthenticated) {
      Toast.show({ type: 'info', text1: 'Sign in to follow artists' });
      return;
    }
    toggleFollow(artistId!);
  };

  return (
    <View style={styles.bg}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
          {/* Hero Banner */}
          <View style={styles.hero}>
            {/* Back button */}
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={22} color="#fff" />
            </TouchableOpacity>

            {/* Mosaic background from featured artworks */}
            {gallery.featuredArtworks.length > 0 ? (
              <View style={styles.heroMosaic}>
                <Image source={{ uri: gallery.featuredArtworks[0].imageUrl }} style={styles.heroMosaicImg} />
                <LinearGradient
                  colors={['transparent', 'rgba(15,15,26,0.9)', COLORS.background]}
                  style={styles.heroGradient}
                />
              </View>
            ) : (
              <LinearGradient colors={['rgba(139,92,246,0.3)', COLORS.background]} style={styles.heroGradient} />
            )}

            {/* Profile info */}
            <View style={styles.heroProfile}>
              <Image
                source={{ uri: getAvatarUrl(gallery.displayName, gallery.profilePicUrl) }}
                style={styles.avatar}
              />
              <Text style={styles.galleryName}>{gallery.galleryName || gallery.displayName || 'Gallery'}</Text>
              {gallery.displayName && gallery.galleryName && (
                <Text style={styles.artistName}>by {gallery.displayName}</Text>
              )}

              {/* Badges */}
              {badges && badges.length > 0 && (
                <View style={styles.badgesRow}>
                  {badges.map((badge) => {
                    const cfg = getBadgeConfig(badge);
                    return (
                      <View key={badge} style={[styles.badge, { backgroundColor: cfg.bg }]}>
                        <Text style={styles.badgeIcon}>{cfg.icon}</Text>
                        <Text style={[styles.badgeLabel, { color: cfg.color }]}>{cfg.label}</Text>
                      </View>
                    );
                  })}
                </View>
              )}

              {gallery.bio && <Text style={styles.bio} numberOfLines={3}>{gallery.bio}</Text>}

              {/* Stats */}
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{gallery.artworkCount}</Text>
                  <Text style={styles.statLabel}>Artworks</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{followStatus?.followersCount ?? 0}</Text>
                  <Text style={styles.statLabel}>Followers</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{stats?.averageRating.toFixed(1) ?? '—'}</Text>
                  <Text style={styles.statLabel}>Avg. Rating</Text>
                </View>
                {stats && (
                  <>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                      <Text style={styles.statValue}>{stats.totalLikes}</Text>
                      <Text style={styles.statLabel}>Likes</Text>
                    </View>
                  </>
                )}
              </View>

              {/* Follow / Edit button */}
              {isOwner ? (
                <TouchableOpacity
                  onPress={() => router.push('/artist/dashboard')}
                  style={styles.editBtn}
                >
                  <Ionicons name="settings-outline" size={16} color={COLORS.gallery[300]} />
                  <Text style={styles.editBtnText}>Manage Gallery</Text>
                </TouchableOpacity>
              ) : (
                isAuthenticated && (
                  <TouchableOpacity
                    onPress={handleFollow}
                    disabled={followPending}
                    style={[styles.followBtn, followStatus?.isFollowing && styles.followBtnActive]}
                    activeOpacity={0.8}
                  >
                    <Ionicons
                      name={followStatus?.isFollowing ? 'person-remove-outline' : 'person-add-outline'}
                      size={16}
                      color={followStatus?.isFollowing ? '#fff' : COLORS.gallery[300]}
                    />
                    <Text style={[styles.followBtnText, followStatus?.isFollowing && styles.followBtnTextActive]}>
                      {followStatus?.isFollowing ? 'Following' : 'Follow Artist'}
                    </Text>
                  </TouchableOpacity>
                )
              )}
            </View>
          </View>

          {/* Artworks Grid */}
          <View style={styles.artworksSection}>
            <View style={styles.artworksHeader}>
              <Text style={styles.artworksTitle}>
                {gallery.artworkCount > 0 ? `${gallery.artworkCount} Artworks` : 'No Artworks'}
              </Text>
            </View>

            {loadingArtworks ? (
              <LoadingSpinner />
            ) : !artworks || artworks.length === 0 ? (
              <EmptyState
                icon="🖼️"
                title="No artworks yet"
                subtitle="This gallery hasn't published any artworks yet"
              />
            ) : (
              <FlatList
                data={artworks}
                keyExtractor={(item) => item.id}
                numColumns={2}
                scrollEnabled={false}
                contentContainerStyle={styles.artworkGrid}
                columnWrapperStyle={{ gap: SPACING.sm }}
                ItemSeparatorComponent={() => <View style={{ height: SPACING.sm }} />}
                renderItem={({ item }) => <ArtworkCard artwork={item} style={{ flex: 1 }} />}
              />
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: COLORS.background },
  hero: { position: 'relative', paddingBottom: SPACING.lg },
  backBtn: {
    position: 'absolute', top: 50, left: SPACING.md, zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.5)', padding: 10, borderRadius: RADIUS.full,
  },
  heroMosaic: { width, height: 220 },
  heroMosaicImg: { width: '100%', height: '100%' },
  heroGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '100%' },
  heroProfile: { alignItems: 'center', paddingTop: 160, paddingHorizontal: SPACING.lg, gap: 8 },
  avatar: {
    width: 88, height: 88, borderRadius: 44, borderWidth: 3,
    borderColor: COLORS.gallery[500], backgroundColor: COLORS.stone[700],
  },
  galleryName: { fontSize: FONT_SIZES['2xl'], fontWeight: '800', color: '#fff', textAlign: 'center' },
  artistName: { fontSize: FONT_SIZES.sm, color: COLORS.stone[400] },
  badgesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' },
  badge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full,
  },
  badgeIcon: { fontSize: 12 },
  badgeLabel: { fontSize: FONT_SIZES.xs, fontWeight: '600' },
  bio: { fontSize: FONT_SIZES.sm, color: COLORS.stone[300], textAlign: 'center', lineHeight: 20, paddingHorizontal: SPACING.md },
  statsRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, flexWrap: 'wrap', justifyContent: 'center' },
  statItem: { alignItems: 'center', minWidth: 64 },
  statValue: { fontSize: FONT_SIZES.xl, fontWeight: '800', color: '#fff' },
  statLabel: { fontSize: FONT_SIZES.xs, color: COLORS.stone[400] },
  statDivider: { width: 1, height: 28, backgroundColor: 'rgba(255,255,255,0.12)' },
  followBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: SPACING.xl, paddingVertical: 12,
    borderRadius: RADIUS.full, borderWidth: 1.5,
    borderColor: COLORS.gallery[500], marginTop: SPACING.sm,
  },
  followBtnActive: { backgroundColor: COLORS.gallery[600], borderColor: COLORS.gallery[600] },
  followBtnText: { fontSize: FONT_SIZES.sm, fontWeight: '700', color: COLORS.gallery[300] },
  followBtnTextActive: { color: '#fff' },
  editBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: SPACING.xl, paddingVertical: 12,
    borderRadius: RADIUS.full, borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.2)', marginTop: SPACING.sm,
  },
  editBtnText: { fontSize: FONT_SIZES.sm, fontWeight: '600', color: COLORS.stone[200] },
  artworksSection: { padding: SPACING.md },
  artworksHeader: { marginBottom: SPACING.md },
  artworksTitle: { fontSize: FONT_SIZES.xl, fontWeight: '700', color: '#fff' },
  artworkGrid: { gap: SPACING.sm },
});
