import React from 'react';
import { View, Text, FlatList, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, RADIUS } from '@/utils/constants';
import { useCollection, useRemoveFromCollection } from '@/hooks/index';
import { formatDate } from '@/utils/helpers';
import { LoadingSpinner, EmptyState } from '@/components/common/ThemedView';
import type { CollectionItem } from '@/types';
import { Alert } from 'react-native';

function CollectionItemCard({ item, collectionId }: { item: CollectionItem; collectionId: string }) {
  const router = useRouter();
  const { mutate: removeItem } = useRemoveFromCollection();

  const handleRemove = () => {
    Alert.alert('Remove Artwork', `Remove "${item.title}" from this collection?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removeItem({ collectionId, artworkId: item.artworkId }) },
    ]);
  };

  return (
    <TouchableOpacity
      onPress={() => router.push(`/artwork/${item.artworkId}`)}
      style={styles.itemCard}
      activeOpacity={0.85}
    >
      <Image source={{ uri: item.imageUrl }} style={styles.itemImage} />
      <View style={styles.itemInfo}>
        <Text style={styles.itemTitle} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.itemArtist}>by {item.artistName}</Text>
        <Text style={styles.itemDate}>Added {formatDate(item.addedAt)}</Text>
      </View>
      <TouchableOpacity onPress={handleRemove} style={styles.removeBtn}>
        <Ionicons name="trash-outline" size={16} color={COLORS.error} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

export default function CollectionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: collection, isLoading } = useCollection(id!);

  if (isLoading) return <LoadingSpinner message="Loading collection…" />;
  if (!collection) return null;

  return (
    <View style={styles.bg}>
      <SafeAreaView style={{ flex: 1 }}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={styles.title} numberOfLines={1}>{collection.name}</Text>
            <Text style={styles.subtitle}>{collection.itemCount} artworks</Text>
          </View>
          <View style={[styles.privacyBadge, { backgroundColor: collection.isPublic ? 'rgba(34,197,94,0.15)' : 'rgba(120,113,108,0.15)' }]}>
            <Ionicons
              name={collection.isPublic ? 'globe-outline' : 'lock-closed-outline'}
              size={14}
              color={collection.isPublic ? '#22c55e' : COLORS.stone[400]}
            />
          </View>
        </View>

        {collection.description && (
          <Text style={styles.description}>{collection.description}</Text>
        )}

        {collection.items.length === 0 ? (
          <EmptyState
            icon="🖼️"
            title="Collection is empty"
            subtitle="Browse artworks and save them to this collection"
            action={{ label: 'Browse Artworks', onPress: () => router.push('/tabs/search') }}
          />
        ) : (
          <FlatList
            data={collection.items}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <CollectionItemCard item={item} collectionId={id!} />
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
  header: { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, gap: SPACING.sm },
  backBtn: { padding: 8 },
  headerInfo: { flex: 1 },
  title: { fontSize: FONT_SIZES.xl, fontWeight: '700', color: '#fff' },
  subtitle: { fontSize: FONT_SIZES.xs, color: COLORS.stone[400], marginTop: 2 },
  privacyBadge: { padding: 8, borderRadius: RADIUS.md },
  description: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.md, fontSize: FONT_SIZES.sm, color: COLORS.stone[300], lineHeight: 20 },
  list: { padding: SPACING.md, paddingBottom: 32 },
  itemCard: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, padding: SPACING.md,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
  },
  itemImage: { width: 64, height: 64, borderRadius: RADIUS.md, backgroundColor: COLORS.stone[800] },
  itemInfo: { flex: 1, gap: 3 },
  itemTitle: { fontSize: FONT_SIZES.sm, fontWeight: '600', color: '#fff' },
  itemArtist: { fontSize: FONT_SIZES.xs, color: COLORS.stone[400] },
  itemDate: { fontSize: 10, color: COLORS.stone[500] },
  removeBtn: { padding: 8 },
});
