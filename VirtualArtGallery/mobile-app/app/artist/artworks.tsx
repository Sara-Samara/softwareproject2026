import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Image, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, RADIUS } from '@/utils/constants';
import { useMyArtworks, useUpdateArtwork, useDeleteArtwork } from '@/hooks/useArtworks';
import { formatPrice, formatDate, getArtworkTypeIcon } from '@/utils/helpers';
import { LoadingSpinner, EmptyState } from '@/components/common/ThemedView';
import type { Artwork } from '@/types';

function ArtworkManageCard({ artwork, onEdit, onDelete, onTogglePublish }: {
  artwork: Artwork;
  onEdit: () => void;
  onDelete: () => void;
  onTogglePublish: () => void;
}) {
  return (
    <View style={styles.card}>
      <Image source={{ uri: artwork.imageUrl }} style={styles.cardImage} />
      <View style={styles.cardBody}>
        <View style={styles.cardTop}>
          <View style={styles.cardTitleRow}>
            <Text style={styles.cardTitle} numberOfLines={1}>{artwork.title}</Text>
            <View style={[styles.publishBadge, { backgroundColor: artwork.isPublished ? 'rgba(34,197,94,0.15)' : 'rgba(245,158,11,0.15)' }]}>
              <Text style={[styles.publishText, { color: artwork.isPublished ? '#22c55e' : '#f59e0b' }]}>
                {artwork.isPublished ? 'Published' : 'Draft'}
              </Text>
            </View>
          </View>
          <Text style={styles.cardMeta}>{getArtworkTypeIcon(artwork.artworkType)} {artwork.artworkType}</Text>
          {artwork.price && <Text style={styles.cardPrice}>{formatPrice(artwork.price)}</Text>}
          <Text style={styles.cardDate}>{formatDate(artwork.createdAt)}</Text>
        </View>

        {/* Action buttons */}
        <View style={styles.cardActions}>
          <TouchableOpacity onPress={onEdit} style={styles.actionBtn}>
            <Ionicons name="pencil-outline" size={16} color={COLORS.gallery[400]} />
            <Text style={styles.actionBtnText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onTogglePublish} style={styles.actionBtn}>
            <Ionicons
              name={artwork.isPublished ? 'eye-off-outline' : 'eye-outline'}
              size={16}
              color={artwork.isPublished ? COLORS.stone[400] : '#22c55e'}
            />
            <Text style={[styles.actionBtnText, { color: artwork.isPublished ? COLORS.stone[400] : '#22c55e' }]}>
              {artwork.isPublished ? 'Unpublish' : 'Publish'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onDelete} style={styles.actionBtn}>
            <Ionicons name="trash-outline" size={16} color={COLORS.error} />
            <Text style={[styles.actionBtnText, { color: COLORS.error }]}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

export default function ArtworksManageScreen() {
  const router = useRouter();
  const { data: artworks, isLoading } = useMyArtworks();
  const { mutate: updateArtwork } = useUpdateArtwork();
  const { mutate: deleteArtwork } = useDeleteArtwork();
  const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all');

  const filtered = artworks?.filter((a) => {
    if (filter === 'published') return a.isPublished;
    if (filter === 'draft') return !a.isPublished;
    return true;
  }) ?? [];

  const handleDelete = (id: string, title: string) => {
    Alert.alert('Delete Artwork', `Delete "${title}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteArtwork(id) },
    ]);
  };

  const handleTogglePublish = (artwork: Artwork) => {
    updateArtwork({ id: artwork.id, data: { isPublished: !artwork.isPublished } });
  };

  return (
    <View style={styles.bg}>
      <SafeAreaView style={{ flex: 1 }}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>My Artworks</Text>
          <TouchableOpacity onPress={() => router.push('/artist/upload')} style={styles.uploadBtn}>
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.uploadBtnText}>Upload</Text>
          </TouchableOpacity>
        </View>

        {/* Filter tabs */}
        <View style={styles.filters}>
          {(['all', 'published', 'draft'] as const).map((f) => (
            <TouchableOpacity
              key={f}
              onPress={() => setFilter(f)}
              style={[styles.filterTab, filter === f && styles.filterTabActive]}
            >
              <Text style={[styles.filterTabText, filter === f && styles.filterTabTextActive]}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
                {f === 'all' && artworks && ` (${artworks.length})`}
                {f === 'published' && artworks && ` (${artworks.filter((a) => a.isPublished).length})`}
                {f === 'draft' && artworks && ` (${artworks.filter((a) => !a.isPublished).length})`}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {isLoading ? (
          <LoadingSpinner message="Loading artworks…" />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="🖼️"
            title="No artworks"
            subtitle={filter === 'all' ? 'Upload your first artwork to get started' : `No ${filter} artworks`}
            action={{ label: 'Upload Artwork', onPress: () => router.push('/artist/upload') }}
          />
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <ArtworkManageCard
                artwork={item}
                onEdit={() => router.push(`/artwork/${item.id}`)}
                onDelete={() => handleDelete(item.id, item.title)}
                onTogglePublish={() => handleTogglePublish(item)}
              />
            )}
            ItemSeparatorComponent={() => <View style={{ height: SPACING.sm }} />}
          />
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SPACING.md },
  title: { fontSize: FONT_SIZES['2xl'], fontWeight: '800', color: '#fff' },
  uploadBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: COLORS.gallery[600], paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: RADIUS.full,
  },
  uploadBtnText: { color: '#fff', fontWeight: '700', fontSize: FONT_SIZES.sm },
  filters: { flexDirection: 'row', paddingHorizontal: SPACING.md, marginBottom: SPACING.md, gap: SPACING.sm },
  filterTab: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: RADIUS.full,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
  },
  filterTabActive: { backgroundColor: 'rgba(139,92,246,0.2)', borderColor: COLORS.gallery[500] },
  filterTabText: { fontSize: FONT_SIZES.sm, color: COLORS.stone[400], fontWeight: '600' },
  filterTabTextActive: { color: COLORS.gallery[300] },
  list: { padding: SPACING.md, paddingBottom: 32 },
  card: {
    flexDirection: 'row', backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl, overflow: 'hidden',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
  },
  cardImage: { width: 96, backgroundColor: COLORS.stone[800] },
  cardBody: { flex: 1, padding: SPACING.md, gap: SPACING.sm },
  cardTop: { gap: 3 },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  cardTitle: { flex: 1, fontSize: FONT_SIZES.base, fontWeight: '700', color: '#fff' },
  publishBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full },
  publishText: { fontSize: 10, fontWeight: '700' },
  cardMeta: { fontSize: FONT_SIZES.xs, color: COLORS.stone[400] },
  cardPrice: { fontSize: FONT_SIZES.sm, fontWeight: '700', color: COLORS.gallery[400] },
  cardDate: { fontSize: 10, color: COLORS.stone[500] },
  cardActions: { flexDirection: 'row', gap: SPACING.sm },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: 4 },
  actionBtnText: { fontSize: FONT_SIZES.xs, color: COLORS.gallery[400], fontWeight: '600' },
});
