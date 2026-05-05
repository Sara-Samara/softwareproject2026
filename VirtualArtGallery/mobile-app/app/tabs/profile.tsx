import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, Image, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, FONT_SIZES, RADIUS } from '@/utils/constants';
import { useAuthStore } from '@/store/authStore';
import { useLogout, useUpdateProfilePicture } from '@/hooks/useAuth';
import { useMyOrders } from '@/hooks/index';
import { useMyCollections } from '@/hooks/index';
import { getAvatarUrl, formatDate } from '@/utils/helpers';
import { GradientButton, OutlineButton, LoadingSpinner } from '@/components/common/ThemedView';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const logout = useLogout();
  const { mutate: updatePic, isPending: uploadingPic } = useUpdateProfilePicture();
  const { data: orders } = useMyOrders();
  const { data: collections } = useMyCollections();

  if (!isAuthenticated || !user) {
    return (
      <View style={styles.bg}>
        <SafeAreaView style={{ flex: 1 }}>
          <View style={styles.guestContainer}>
            <Text style={styles.guestIcon}>👤</Text>
            <Text style={styles.guestTitle}>You're not signed in</Text>
            <Text style={styles.guestSub}>Sign in to access your profile, orders, and more</Text>
            <View style={styles.guestActions}>
              <GradientButton title="Sign In" onPress={() => router.push('/auth/login')} />
              <OutlineButton title="Create Account" onPress={() => router.push('/auth/register')} />
            </View>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const formData = new FormData();
      formData.append('file', {
        uri: asset.uri,
        type: asset.mimeType || 'image/jpeg',
        name: 'profile.jpg',
      } as any);
      updatePic(formData);
    }
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ]);
  };

  const menuItems = [
    { icon: 'receipt-outline', label: 'My Orders', count: orders?.length, onPress: () => router.push('/orders/index') },
    { icon: 'bookmark-outline', label: 'Collections', count: collections?.length, onPress: () => router.push('/collections/index') },
    { icon: 'notifications-outline', label: 'Notifications', onPress: () => router.push('/notifications/index') },
    { icon: 'time-outline', label: 'Activity Feed', onPress: () => router.push('/activity/index') },
    { icon: 'create-outline', label: 'Edit Profile', onPress: () => router.push('/profile/edit') },
    { icon: 'settings-outline', label: 'Notification Settings', onPress: () => router.push('/profile/settings') },
  ];

  return (
    <View style={styles.bg}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
          {/* Header with gradient */}
          <LinearGradient colors={['rgba(139,92,246,0.2)', 'transparent']} style={styles.headerGradient}>
            <View style={styles.profileHeader}>
              {/* Avatar */}
              <TouchableOpacity onPress={handlePickImage} style={styles.avatarWrapper} activeOpacity={0.85}>
                {uploadingPic ? (
                  <View style={[styles.avatar, styles.avatarLoading]}>
                    <LoadingSpinner />
                  </View>
                ) : (
                  <Image
                    source={{ uri: getAvatarUrl(user.displayName, user.profilePicUrl) }}
                    style={styles.avatar}
                  />
                )}
                <View style={styles.avatarEditBadge}>
                  <Ionicons name="camera" size={14} color="#fff" />
                </View>
              </TouchableOpacity>

              {/* Info */}
              <Text style={styles.displayName}>{user.displayName || 'User'}</Text>
              <Text style={styles.email}>{user.email}</Text>
              <View style={styles.typeBadge}>
                <Text style={styles.typeBadgeText}>{user.userType}</Text>
              </View>
              {user.bio && <Text style={styles.bio} numberOfLines={3}>{user.bio}</Text>}
              {user.galleryName && (
                <View style={styles.galleryRow}>
                  <Ionicons name="business-outline" size={14} color={COLORS.gallery[400]} />
                  <Text style={styles.galleryName}>{user.galleryName}</Text>
                </View>
              )}
              <Text style={styles.joinDate}>Member since {formatDate(user.createdAt)}</Text>
            </View>
          </LinearGradient>

          {/* Artist Dashboard shortcut */}
          {user.userType === 'Artist' && (
            <TouchableOpacity
              onPress={() => router.push('/(artist)/dashboard')}
              style={styles.artistCard}
              activeOpacity={0.85}
            >
              <LinearGradient colors={['#8b5cf6', '#6d28d9']} style={styles.artistCardInner}>
                <Ionicons name="easel-outline" size={22} color="#fff" />
                <View style={styles.artistCardText}>
                  <Text style={styles.artistCardTitle}>Artist Dashboard</Text>
                  <Text style={styles.artistCardSub}>Manage artworks, view analytics</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.7)" />
              </LinearGradient>
            </TouchableOpacity>
          )}

          {/* Menu */}
          <View style={styles.menuSection}>
            {menuItems.map((item, idx) => (
              <TouchableOpacity key={idx} onPress={item.onPress} style={styles.menuItem} activeOpacity={0.7}>
                <View style={styles.menuIconWrap}>
                  <Ionicons name={item.icon as any} size={20} color={COLORS.gallery[400]} />
                </View>
                <Text style={styles.menuLabel}>{item.label}</Text>
                <View style={styles.menuRight}>
                  {item.count !== undefined && item.count > 0 && (
                    <View style={styles.menuBadge}>
                      <Text style={styles.menuBadgeText}>{item.count}</Text>
                    </View>
                  )}
                  <Ionicons name="chevron-forward" size={18} color={COLORS.stone[600]} />
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Logout */}
          <View style={styles.logoutSection}>
            <OutlineButton title="Sign Out" onPress={handleLogout} danger />
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: COLORS.background },
  guestContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xl, gap: SPACING.md },
  guestIcon: { fontSize: 64 },
  guestTitle: { fontSize: FONT_SIZES['2xl'], fontWeight: '800', color: '#fff' },
  guestSub: { fontSize: FONT_SIZES.sm, color: COLORS.stone[400], textAlign: 'center', lineHeight: 20 },
  guestActions: { width: '100%', gap: SPACING.sm, marginTop: SPACING.md },
  headerGradient: { paddingTop: SPACING.md },
  profileHeader: { alignItems: 'center', padding: SPACING.lg, gap: 6 },
  avatarWrapper: { position: 'relative', marginBottom: SPACING.sm },
  avatar: { width: 96, height: 96, borderRadius: 48, borderWidth: 3, borderColor: COLORS.gallery[500] },
  avatarLoading: { backgroundColor: COLORS.stone[800], alignItems: 'center', justifyContent: 'center' },
  avatarEditBadge: {
    position: 'absolute', bottom: 2, right: 2,
    backgroundColor: COLORS.gallery[600], borderRadius: 12,
    width: 24, height: 24, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: COLORS.background,
  },
  displayName: { fontSize: FONT_SIZES['2xl'], fontWeight: '800', color: '#fff' },
  email: { fontSize: FONT_SIZES.sm, color: COLORS.stone[400] },
  typeBadge: {
    backgroundColor: 'rgba(139,92,246,0.2)', paddingHorizontal: 12, paddingVertical: 4,
    borderRadius: RADIUS.full, borderWidth: 1, borderColor: 'rgba(139,92,246,0.4)', marginTop: 4,
  },
  typeBadgeText: { fontSize: FONT_SIZES.xs, color: COLORS.gallery[300], fontWeight: '700' },
  bio: { fontSize: FONT_SIZES.sm, color: COLORS.stone[300], textAlign: 'center', lineHeight: 20, paddingHorizontal: SPACING.lg, marginTop: 4 },
  galleryRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  galleryName: { fontSize: FONT_SIZES.sm, color: COLORS.gallery[400], fontWeight: '600' },
  joinDate: { fontSize: FONT_SIZES.xs, color: COLORS.stone[500], marginTop: 2 },
  artistCard: { marginHorizontal: SPACING.md, marginBottom: SPACING.md, borderRadius: RADIUS.xl, overflow: 'hidden' },
  artistCardInner: { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, gap: SPACING.md },
  artistCardText: { flex: 1 },
  artistCardTitle: { fontSize: FONT_SIZES.md, fontWeight: '700', color: '#fff' },
  artistCardSub: { fontSize: FONT_SIZES.xs, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  menuSection: {
    marginHorizontal: SPACING.md, backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl, borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', padding: SPACING.md,
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)',
    gap: SPACING.md,
  },
  menuIconWrap: {
    width: 36, height: 36, borderRadius: RADIUS.md,
    backgroundColor: 'rgba(139,92,246,0.15)', alignItems: 'center', justifyContent: 'center',
  },
  menuLabel: { flex: 1, fontSize: FONT_SIZES.base, color: '#fff', fontWeight: '500' },
  menuRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  menuBadge: {
    backgroundColor: COLORS.gallery[600], borderRadius: 10,
    paddingHorizontal: 7, paddingVertical: 2,
  },
  menuBadgeText: { fontSize: 11, fontWeight: '700', color: '#fff' },
  logoutSection: { margin: SPACING.md, marginTop: SPACING.lg },
});
