import React from 'react';
import {
  View, Text, ScrollView, StyleSheet, Image, TouchableOpacity, FlatList, Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, RADIUS } from '@/utils/constants';
import { useTopArtists } from '@/hooks/index';
import { useGalleries } from '@/hooks/index';
import { useSearchArtworks } from '@/hooks/useArtworks';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { useUnreadCount } from '@/hooks/index';
import ArtworkCard from '@/components/artwork/ArtworkCard';
import { LoadingSpinner, SectionHeader, GradientButton } from '@/components/common/ThemedView';
import { getAvatarUrl, formatPrice } from '@/utils/helpers';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const totalItems = useCartStore((s) => s.totalItems)();
  const { data: unread } = useUnreadCount(isAuthenticated);
  const { data: topArtists, isLoading: loadingArtists } = useTopArtists(6);
  const { data: galleries } = useGalleries(1, 6);
  const { data: featured } = useSearchArtworks({ sortBy: 'most_liked', pageSize: 8 });

  return (
    <View style={styles.bg}>
      <SafeAreaView style={styles.safe}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
          {/* Top bar */}
          <View style={styles.topBar}>
            <View>
              <Text style={styles.greeting}>
                {isAuthenticated ? `Hello, ${user?.displayName?.split(' ')[0] ?? 'there'} 👋` : 'Virtual Art Gallery'}
              </Text>
              <Text style={styles.greetingSub}>Discover amazing art</Text>
            </View>
            <View style={styles.topActions}>
              <TouchableOpacity onPress={() => router.push('/notifications/index')} style={styles.iconBtn}>
                <Ionicons name="notifications-outline" size={22} color="#fff" />
                {(unread?.count ?? 0) > 0 && <View style={styles.dot} />}
              </TouchableOpacity>
              <TouchableOpacity onPress={() => router.push('/cart/index')} style={styles.iconBtn}>
                <Ionicons name="cart-outline" size={22} color="#fff" />
                {totalItems > 0 && (
                  <View style={styles.cartBadge}>
                    <Text style={styles.cartBadgeText}>{totalItems}</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Hero Banner */}
          <LinearGradient
            colors={['rgba(139,92,246,0.3)', 'rgba(109,40,217,0.15)', 'transparent']}
            style={styles.heroBanner}
          >
            <View style={styles.heroContent}>
              <Text style={styles.heroTitle}>Explore Virtual{'\n'}Art Galleries</Text>
              <Text style={styles.heroSub}>Discover and collect digital masterpieces from artists worldwide</Text>
              <View style={styles.heroActions}>
                <GradientButton title="Browse Galleries" onPress={() => router.push('/tabs/browse')} small />
                <TouchableOpacity onPress={() => router.push('/tabs/search')} style={styles.heroSearchBtn}>
                  <Ionicons name="search" size={16} color={COLORS.gallery[300]} />
                  <Text style={styles.heroSearchText}>Search artworks</Text>
                </TouchableOpacity>
              </View>
            </View>
          </LinearGradient>

          {/* Top Artists */}
          <View style={styles.section}>
            <SectionHeader
              title="Top Artists"
              subtitle="Most followed creators"
              action={{ label: 'See all', onPress: () => router.push('/tabs/browse') }}
            />
            {loadingArtists ? (
              <LoadingSpinner />
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
                {topArtists?.map((artist) => (
                  <TouchableOpacity
                    key={artist.id}
                    onPress={() => router.push(`/gallery/${artist.id}`)}
                    style={styles.artistCard}
                    activeOpacity={0.85}
                  >
                    <Image
                      source={{ uri: getAvatarUrl(artist.displayName, artist.profilePicUrl) }}
                      style={styles.artistAvatar}
                    />
                    <Text style={styles.artistName} numberOfLines={1}>
                      {artist.displayName || 'Artist'}
                    </Text>
                    <Text style={styles.artistStat}>{artist.artworkCount} works</Text>
                    <View style={styles.artistStatRow}>
                      <Ionicons name="people" size={11} color={COLORS.stone[400]} />
                      <Text style={styles.artistStat}>{artist.followerCount}</Text>
                      <Ionicons name="star" size={11} color={COLORS.gold} />
                      <Text style={styles.artistStat}>{artist.averageRating.toFixed(1)}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>

          {/* Featured Artworks */}
          <View style={styles.section}>
            <SectionHeader
              title="Featured Artworks"
              subtitle="Most liked this week"
              action={{ label: 'See all', onPress: () => router.push('/tabs/search') }}
            />
            <FlatList
              data={featured?.items ?? []}
              keyExtractor={(item) => item.id}
              numColumns={2}
              scrollEnabled={false}
              columnWrapperStyle={{ gap: SPACING.sm }}
              contentContainerStyle={{ gap: SPACING.sm }}
              renderItem={({ item }) => (
                <ArtworkCard artwork={item} style={{ flex: 1 }} />
              )}
              ListEmptyComponent={
                <View style={styles.emptyArtworks}>
                  <Text style={styles.emptyText}>No artworks yet</Text>
                </View>
              }
            />
          </View>

          {/* CTA for unauthenticated */}
          {!isAuthenticated && (
            <LinearGradient colors={['rgba(139,92,246,0.2)', 'rgba(109,40,217,0.1)']} style={styles.ctaCard}>
              <Text style={styles.ctaTitle}>Join the community</Text>
              <Text style={styles.ctaSub}>Create an account to like artworks, follow artists, and more</Text>
              <View style={styles.ctaActions}>
                <GradientButton title="Get Started" onPress={() => router.push('/auth/register')} small />
                <TouchableOpacity onPress={() => router.push('/auth/login')}>
                  <Text style={styles.ctaLogin}>Sign in</Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: COLORS.background },
  safe: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  greeting: { fontSize: FONT_SIZES.lg, fontWeight: '700', color: '#fff' },
  greetingSub: { fontSize: FONT_SIZES.xs, color: COLORS.stone[400], marginTop: 2 },
  topActions: { flexDirection: 'row', gap: SPACING.sm },
  iconBtn: { position: 'relative', padding: 8 },
  dot: {
    position: 'absolute', top: 6, right: 6,
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: COLORS.gallery[500],
  },
  cartBadge: {
    position: 'absolute', top: 2, right: 2,
    backgroundColor: COLORS.gallery[500],
    borderRadius: 10, minWidth: 16, height: 16,
    alignItems: 'center', justifyContent: 'center',
  },
  cartBadgeText: { fontSize: 9, fontWeight: '800', color: '#fff' },
  heroBanner: {
    marginHorizontal: SPACING.md,
    borderRadius: RADIUS['2xl'],
    marginBottom: SPACING.xl,
    overflow: 'hidden',
  },
  heroContent: { padding: SPACING.xl },
  heroTitle: { fontSize: FONT_SIZES['3xl'], fontWeight: '800', color: '#fff', lineHeight: 38, marginBottom: SPACING.sm },
  heroSub: { fontSize: FONT_SIZES.sm, color: COLORS.stone[300], lineHeight: 20, marginBottom: SPACING.lg },
  heroActions: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  heroSearchBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: SPACING.md, paddingVertical: 10,
    borderRadius: RADIUS.full,
    borderWidth: 1, borderColor: 'rgba(139,92,246,0.4)',
  },
  heroSearchText: { fontSize: FONT_SIZES.sm, color: COLORS.gallery[300] },
  section: { paddingHorizontal: SPACING.md, marginBottom: SPACING.xl },
  hScroll: { paddingRight: SPACING.md, gap: SPACING.md },
  artistCard: { alignItems: 'center', width: 88 },
  artistAvatar: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: COLORS.stone[700],
    marginBottom: 6, borderWidth: 2, borderColor: COLORS.gallery[600],
  },
  artistName: { fontSize: FONT_SIZES.xs, fontWeight: '600', color: '#fff', textAlign: 'center' },
  artistStat: { fontSize: 10, color: COLORS.stone[400], marginTop: 1 },
  artistStatRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  emptyArtworks: { alignItems: 'center', padding: SPACING.xl },
  emptyText: { color: COLORS.stone[500], fontSize: FONT_SIZES.sm },
  ctaCard: {
    marginHorizontal: SPACING.md,
    borderRadius: RADIUS['2xl'],
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: 'rgba(139,92,246,0.3)',
  },
  ctaTitle: { fontSize: FONT_SIZES.xl, fontWeight: '700', color: '#fff', marginBottom: 6 },
  ctaSub: { fontSize: FONT_SIZES.sm, color: COLORS.stone[300], lineHeight: 20, marginBottom: SPACING.lg },
  ctaActions: { flexDirection: 'row', alignItems: 'center', gap: SPACING.lg },
  ctaLogin: { fontSize: FONT_SIZES.sm, color: COLORS.gallery[400], fontWeight: '600' },
});
