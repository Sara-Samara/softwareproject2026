import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, RADIUS } from '@/utils/constants';
import { useActivityFeed } from '@/hooks/index';
import { formatRelativeTime, getAvatarUrl, getActivityColor } from '@/utils/helpers';
import { LoadingSpinner, EmptyState } from '@/components/common/ThemedView';
import type { Activity } from '@/types';

const ACTIVITY_ICONS: Record<string, string> = {
  like: '❤️', follow: '👥', comment: '💬', review: '⭐',
};

function ActivityItem({ item }: { item: Activity }) {
  const router = useRouter();
  const color = getActivityColor(item.type);

  const handlePress = () => {
    if (item.entityId && item.type !== 'follow') router.push(`/artwork/${item.entityId}`);
    else if (item.actorId) router.push(`/gallery/${item.actorId}`);
  };

  return (
    <TouchableOpacity onPress={handlePress} style={styles.item} activeOpacity={0.8}>
      {/* Avatar + icon badge */}
      <View style={styles.avatarWrap}>
        <Image
          source={{ uri: getAvatarUrl(item.actorName, item.actorAvatar) }}
          style={styles.avatar}
        />
        <View style={[styles.iconBadge, { backgroundColor: color + '30' }]}>
          <Text style={styles.iconText}>{ACTIVITY_ICONS[item.type] ?? '🔔'}</Text>
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.contentTop}>
          <Text style={styles.actorName} numberOfLines={1}>{item.actorName ?? 'Someone'}</Text>
          <Text style={styles.time}>{formatRelativeTime(item.createdAt)}</Text>
        </View>
        <Text style={styles.message} numberOfLines={2}>{item.message}</Text>

        {item.entityImage && (
          <View style={styles.entityRow}>
            <Image source={{ uri: item.entityImage }} style={styles.entityThumb} />
            <Text style={styles.entityTitle} numberOfLines={1}>{item.entityTitle}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

export default function ActivityScreen() {
  const router = useRouter();
  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useActivityFeed();

  const activities = data?.pages.flatMap((p) => p.activities) ?? [];

  return (
    <View style={styles.bg}>
      <SafeAreaView style={{ flex: 1 }}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.title}>Activity Feed</Text>
          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>Live</Text>
          </View>
        </View>

        {isLoading ? (
          <LoadingSpinner message="Loading activity…" />
        ) : activities.length === 0 ? (
          <EmptyState
            icon="📡"
            title="No activity yet"
            subtitle="Follow artists to see their latest activity here"
            action={{ label: 'Browse Galleries', onPress: () => router.push('/tabs/browse') }}
          />
        ) : (
          <FlatList
            data={activities}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => <ActivityItem item={item} />}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            onEndReached={() => hasNextPage && fetchNextPage()}
            onEndReachedThreshold={0.5}
            ListFooterComponent={isFetchingNextPage ? <LoadingSpinner /> : null}
          />
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, gap: SPACING.sm },
  backBtn: { padding: 8 },
  title: { flex: 1, fontSize: FONT_SIZES.xl, fontWeight: '700', color: '#fff' },
  liveBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(139,92,246,0.15)', paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: RADIUS.full, borderWidth: 1, borderColor: 'rgba(139,92,246,0.3)',
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.gallery[400] },
  liveText: { fontSize: FONT_SIZES.xs, color: COLORS.gallery[300], fontWeight: '600' },
  list: { paddingBottom: 32 },
  separator: { height: 1, backgroundColor: 'rgba(255,255,255,0.05)', marginLeft: 72 },
  item: { flexDirection: 'row', padding: SPACING.md, gap: SPACING.md },
  avatarWrap: { position: 'relative' },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.stone[700] },
  iconBadge: {
    position: 'absolute', bottom: -2, right: -2,
    width: 20, height: 20, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: COLORS.background,
  },
  iconText: { fontSize: 10 },
  content: { flex: 1, gap: 3 },
  contentTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  actorName: { fontSize: FONT_SIZES.sm, fontWeight: '700', color: '#fff', flex: 1 },
  time: { fontSize: FONT_SIZES.xs, color: COLORS.stone[500] },
  message: { fontSize: FONT_SIZES.sm, color: COLORS.stone[300], lineHeight: 20 },
  entityRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  entityThumb: { width: 36, height: 36, borderRadius: RADIUS.sm, backgroundColor: COLORS.stone[800] },
  entityTitle: { fontSize: FONT_SIZES.xs, color: COLORS.stone[400], flex: 1 },
});
