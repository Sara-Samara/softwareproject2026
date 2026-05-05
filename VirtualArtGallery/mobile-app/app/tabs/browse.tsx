import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, RADIUS } from '@/utils/constants';
import { useGalleries, useSearchGalleries } from '@/hooks/index';
import GalleryCard from '@/components/gallery/GalleryCard';
import { LoadingSpinner, EmptyState } from '@/components/common/ThemedView';

export default function BrowseScreen() {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const { data: allGalleries, isLoading: loadingAll } = useGalleries(page, 12);
  const { data: searchResults, isLoading: loadingSearch } = useSearchGalleries(query);

  const galleries = query ? searchResults?.galleries : allGalleries?.galleries;
  const totalCount = query ? searchResults?.totalCount : allGalleries?.totalCount;
  const isLoading = query ? loadingSearch : loadingAll;

  return (
    <View style={styles.bg}>
      <SafeAreaView style={{ flex: 1 }}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Browse Galleries</Text>
          <Text style={styles.subtitle}>{totalCount ?? 0} galleries</Text>
        </View>

        {/* Search */}
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={18} color={COLORS.stone[400]} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search galleries & artists…"
              placeholderTextColor={COLORS.stone[500]}
              value={query}
              onChangeText={(t) => { setQuery(t); setPage(1); }}
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => setQuery('')}>
                <Ionicons name="close-circle" size={18} color={COLORS.stone[400]} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {isLoading ? (
          <LoadingSpinner message="Loading galleries…" />
        ) : !galleries || galleries.length === 0 ? (
          <EmptyState
            icon="🏛️"
            title="No galleries found"
            subtitle={query ? `No results for "${query}"` : 'No galleries available yet'}
          />
        ) : (
          <FlatList
            data={galleries}
            keyExtractor={(item) => item.artistId}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => <GalleryCard gallery={item} />}
            onEndReached={() => {
              if (!query && allGalleries && page * 12 < allGalleries.totalCount) setPage((p) => p + 1);
            }}
            onEndReachedThreshold={0.5}
            ItemSeparatorComponent={() => <View style={{ height: SPACING.md }} />}
          />
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingHorizontal: SPACING.md, paddingTop: SPACING.md, paddingBottom: SPACING.sm },
  title: { fontSize: FONT_SIZES['2xl'], fontWeight: '800', color: '#fff' },
  subtitle: { fontSize: FONT_SIZES.sm, color: COLORS.stone[400], marginTop: 2 },
  searchRow: { paddingHorizontal: SPACING.md, paddingBottom: SPACING.md },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  searchInput: { flex: 1, color: '#fff', fontSize: FONT_SIZES.md },
  list: { paddingHorizontal: SPACING.md, paddingBottom: 32 },
});
