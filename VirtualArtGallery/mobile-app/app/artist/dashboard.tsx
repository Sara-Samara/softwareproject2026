import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, FONT_SIZES, RADIUS } from '@/utils/constants';
import { useAuthStore } from '@/store/authStore';
import { useAnalyticsSummary } from '@/hooks/useArtworks';
import { useMyArtworks } from '@/hooks/useArtworks';
import { useUnreadCount } from '@/hooks/index';
import { getAvatarUrl, formatPrice } from '@/utils/helpers';
import { LoadingSpinner } from '@/components/common/ThemedView';
import ArtworkCard from '@/components/artwork/ArtworkCard';

// function StatCard({ icon, label, value, sub, color }: {
//   icon: string; label: string; value: string | number; sub?: string; color?: string;
  
// }) {
//   return (
//     <View style={[styles.statCard, color && { borderColor: color + '30' }]}>
//       <Text style={styles.statIcon}>{icon}</Text>
//       <Text style={[styles.statValue, color && { color }]}>{value}</Text>
//       <Text style={styles.statLabel}>{label}</Text>
//       {sub && <Text style={styles.statSub}>{sub}</Text>}
//     </View>
//   );
// }

export default function DashboardScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { data: summary, isLoading: loadingStats } = useAnalyticsSummary();
  const { data: artworks, isLoading: loadingArtworks } = useMyArtworks();
  const { data: unread } = useUnreadCount(true);

  const publishedCount = artworks?.filter((a) => a.isPublished).length ?? 0;
  const draftCount = artworks?.filter((a) => !a.isPublished).length ?? 0;
  const recentArtworks = artworks?.slice(0, 4) ?? [];

  return (
    <View style={styles.bg}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
          {/* Top bar */}
          <View style={styles.topBar}>
            <TouchableOpacity onPress={() => router.push('/tabs/home')} style={styles.backLink}>
              <Ionicons name="people-outline" size={18} color={COLORS.stone[400]} />
              <Text style={styles.backLinkText}>Browse as Visitor</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/notifications')} style={styles.notifBtn}>
              <Ionicons name="notifications-outline" size={22} color="#fff" />
              {(unread?.count ?? 0) > 0 && (
                <View style={styles.notifDot} />
              )}
            </TouchableOpacity>
          </View>

          {/* Artist Welcome */}
          <LinearGradient colors={['rgba(139,92,246,0.25)', 'transparent']} style={styles.welcomeGrad}>
            <View style={styles.welcomeContent}>
              <Image
                source={{ uri: getAvatarUrl(user?.displayName, user?.profilePicUrl) }}
                style={styles.avatar}
              />
              <View style={styles.welcomeText}>
                <Text style={styles.welcomeHello}>Welcome back,</Text>
                <Text style={styles.welcomeName}>{user?.displayName || 'Artist'}</Text>
                {user?.galleryName && (
                  <Text style={styles.welcomeGallery}>{user.galleryName}</Text>
                )}
              </View>
            </View>
          </LinearGradient>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            {[
              { icon: 'cloud-upload-outline', label: 'Upload', onPress: () => router.push('/artist/upload') },
              { icon: 'images-outline', label: 'Artworks', onPress: () => router.push('/artist/artworks') },
              { icon: 'bar-chart-outline', label: 'Analytics', onPress: () => router.push('/artist/analytics') },
              { icon: 'business-outline', label: 'Gallery', onPress: () => router.push(`/gallery/${user?.id}`) },
            ].map((action, idx) => (
              <TouchableOpacity key={idx} onPress={action.onPress} style={styles.quickBtn} activeOpacity={0.75}>
                <LinearGradient colors={['rgba(139,92,246,0.2)', 'rgba(109,40,217,0.1)']} style={styles.quickBtnInner}>
                  <Ionicons name={action.icon as any} size={22} color={COLORS.gallery[400]} />
                  <Text style={styles.quickBtnLabel}>{action.label}</Text>
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </View>

          {/* Stats Grid */}
          {loadingStats ? (
            <LoadingSpinner />
          ) : summary && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Overview</Text>
              <View style={styles.statsGrid}>
                {/* <StatCard icon="🖼️" label="Artworks" value={summary.totalArtworks} color={COLORS.gallery[400]} />
                <StatCard icon="❤️" label="Likes" value={summary.totalLikes} color="#ef4444" />
                <StatCard icon="👥" label="Followers" value={summary.totalFollowers} color="#3b82f6" />
                <StatCard icon="⭐" label="Avg. Rating" value={summary.averageRating.toFixed(1)} color={COLORS.gold} />
                <StatCard icon="💰" label="Total Sales" value={formatPrice(summary.totalSales)} color="#22c55e" />
                <StatCard icon="📦" label="Orders" value={summary.totalOrders} color="#f59e0b" /> */}
              </View>
            </View>
          )}

          {/* Artwork status */}
          <View style={styles.statusRow}>
            <View style={styles.statusCard}>
              <Ionicons name="checkmark-circle" size={20} color="#22c55e" />
              <Text style={styles.statusValue}>{publishedCount}</Text>
              <Text style={styles.statusLabel}>Published</Text>
            </View>
            <View style={styles.statusCard}>
              <Ionicons name="pencil" size={20} color="#f59e0b" />
              <Text style={styles.statusValue}>{draftCount}</Text>
              <Text style={styles.statusLabel}>Drafts</Text>
            </View>
          </View>

          {/* Recent artworks */}
          {recentArtworks.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Recent Artworks</Text>
                <TouchableOpacity onPress={() => router.push('/artist/artworks')}>
                  <Text style={styles.sectionLink}>See all</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.recentGrid}>
                {recentArtworks.map((artwork) => (
                  <ArtworkCard key={artwork.id} artwork={artwork} style={styles.recentCard} />
                ))}
              </View>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: COLORS.background },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SPACING.md, paddingTop: SPACING.sm },
  backLink: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  backLinkText: { fontSize: FONT_SIZES.xs, color: COLORS.stone[400] },
  notifBtn: { position: 'relative', padding: 8 },
  notifDot: { position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.gallery[500] },
  welcomeGrad: { paddingHorizontal: SPACING.md, paddingBottom: SPACING.md },
  welcomeContent: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  avatar: { width: 56, height: 56, borderRadius: 28, borderWidth: 2, borderColor: COLORS.gallery[500], backgroundColor: COLORS.stone[700] },
  welcomeText: { flex: 1 },
  welcomeHello: { fontSize: FONT_SIZES.sm, color: COLORS.stone[400] },
  welcomeName: { fontSize: FONT_SIZES.xl, fontWeight: '800', color: '#fff' },
  welcomeGallery: { fontSize: FONT_SIZES.xs, color: COLORS.gallery[400], marginTop: 2 },
  quickActions: { flexDirection: 'row', paddingHorizontal: SPACING.md, gap: SPACING.sm, marginBottom: SPACING.lg },
  quickBtn: { flex: 1, borderRadius: RADIUS.xl, overflow: 'hidden' },
  quickBtnInner: { paddingVertical: 14, alignItems: 'center', gap: 6, borderRadius: RADIUS.xl, borderWidth: 1, borderColor: 'rgba(139,92,246,0.2)' },
  quickBtnLabel: { fontSize: 10, color: COLORS.stone[300], fontWeight: '600' },
  section: { paddingHorizontal: SPACING.md, marginBottom: SPACING.lg },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  sectionTitle: { fontSize: FONT_SIZES.lg, fontWeight: '700', color: '#fff', marginBottom: SPACING.md },
  sectionLink: { fontSize: FONT_SIZES.sm, color: COLORS.gallery[400], fontWeight: '600' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  statCard: {
    flex: 1, minWidth: '30%', backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl, padding: SPACING.md, alignItems: 'center', gap: 3,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
  },
  statIcon: { fontSize: 22, marginBottom: 2 },
  statValue: { fontSize: FONT_SIZES.xl, fontWeight: '800', color: '#fff' },
  statLabel: { fontSize: FONT_SIZES.xs, color: COLORS.stone[400], textAlign: 'center' },
  statSub: { fontSize: 10, color: COLORS.stone[500] },
  statusRow: { flexDirection: 'row', gap: SPACING.sm, paddingHorizontal: SPACING.md, marginBottom: SPACING.lg },
  statusCard: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, padding: SPACING.md,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
  },
  statusValue: { fontSize: FONT_SIZES.xl, fontWeight: '800', color: '#fff' },
  statusLabel: { fontSize: FONT_SIZES.xs, color: COLORS.stone[400] },
  recentGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  recentCard: { width: '48%' },
});