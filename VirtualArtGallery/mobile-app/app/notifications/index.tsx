import React from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, RADIUS } from '@/utils/constants';
import { useNotifications, useMarkAsRead, useMarkAllAsRead, useDeleteNotification } from '@/hooks/index';
import { formatRelativeTime, getNotificationIcon } from '@/utils/helpers';
import { LoadingSpinner, EmptyState } from '@/components/common/ThemedView';
import type { Notification } from '@/types';

const NOTIFICATION_COLORS: Record<string, string> = {
  like: '#ef4444',
  follow: '#8b5cf6',
  comment: '#3b82f6',
  review: '#f59e0b',
};

function NotificationItem({ item }: { item: Notification }) {
  const { mutate: markRead } = useMarkAsRead();
  const { mutate: deleteNotif } = useDeleteNotification();
  const router = useRouter();
  const color = NOTIFICATION_COLORS[item.type] ?? COLORS.gallery[400];

  const handlePress = () => {
    if (!item.isRead) markRead(item.id);
    if (item.entityId) {
      if (item.type === 'follow') router.push(`/gallery/${item.triggeredByUserId}`);
      else router.push(`/artwork/${item.entityId}`);
    }
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.8}
      style={[styles.notifItem, !item.isRead && styles.notifUnread]}
    >
      {/* Unread dot */}
      {!item.isRead && <View style={[styles.unreadDot, { backgroundColor: color }]} />}

      <View style={[styles.notifIcon, { backgroundColor: `${color}20` }]}>
        <Text style={styles.notifIconText}>{getNotificationIcon(item.type)}</Text>
      </View>

      <View style={styles.notifContent}>
        <Text style={styles.notifMessage} numberOfLines={2}>{item.message}</Text>
        <Text style={styles.notifTime}>{formatRelativeTime(item.createdAt)}</Text>
      </View>

      <TouchableOpacity onPress={() => deleteNotif(item.id)} style={styles.deleteBtn}>
        <Ionicons name="close" size={16} color={COLORS.stone[500]} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

export default function NotificationsScreen() {
  const router = useRouter();
  const { data: notifications, isLoading } = useNotifications();
  const { mutate: markAll } = useMarkAllAsRead();

  const unreadCount = notifications?.filter((n) => !n.isRead).length ?? 0;

  return (
    <View style={styles.bg}>
      <SafeAreaView style={{ flex: 1 }}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.title}>Notifications</Text>
            {unreadCount > 0 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
              </View>
            )}
          </View>
          {unreadCount > 0 && (
            <TouchableOpacity onPress={() => markAll()} style={styles.markAllBtn}>
              <Text style={styles.markAllText}>Mark all read</Text>
            </TouchableOpacity>
          )}
        </View>

        {isLoading ? (
          <LoadingSpinner message="Loading notifications…" />
        ) : !notifications?.length ? (
          <EmptyState
            icon="🔔"
            title="No notifications"
            subtitle="You'll see likes, follows, comments, and reviews here"
          />
        ) : (
          <FlatList
            data={notifications}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => <NotificationItem item={item} />}
            ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: 'rgba(255,255,255,0.05)' }} />}
          />
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: SPACING.md, paddingTop: SPACING.sm,
  },
  backBtn: { padding: 8 },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: SPACING.sm },
  title: { fontSize: FONT_SIZES.xl, fontWeight: '700', color: '#fff' },
  unreadBadge: {
    backgroundColor: COLORS.gallery[600], borderRadius: 10,
    paddingHorizontal: 7, paddingVertical: 2,
  },
  unreadBadgeText: { fontSize: 11, fontWeight: '800', color: '#fff' },
  markAllBtn: { paddingHorizontal: SPACING.sm },
  markAllText: { fontSize: FONT_SIZES.xs, color: COLORS.gallery[400], fontWeight: '600' },
  list: { paddingBottom: 32 },
  notifItem: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.md,
    position: 'relative',
  },
  notifUnread: { backgroundColor: 'rgba(139,92,246,0.05)' },
  unreadDot: {
    position: 'absolute', left: 6, top: '50%', marginTop: -4,
    width: 8, height: 8, borderRadius: 4,
  },
  notifIcon: {
    width: 42, height: 42, borderRadius: 21,
    alignItems: 'center', justifyContent: 'center',
  },
  notifIconText: { fontSize: 20 },
  notifContent: { flex: 1, gap: 3 },
  notifMessage: { fontSize: FONT_SIZES.sm, color: '#fff', lineHeight: 20 },
  notifTime: { fontSize: FONT_SIZES.xs, color: COLORS.stone[500] },
  deleteBtn: { padding: 8 },
});
