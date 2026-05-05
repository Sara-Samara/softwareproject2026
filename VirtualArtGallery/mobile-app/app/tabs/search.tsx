import React, { useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, RADIUS, ARTWORK_TYPES, SORT_OPTIONS } from '@/utils/constants';
import { useSearchArtworks } from '@/hooks/useArtworks';
import ArtworkCard from '@/components/artwork/ArtworkCard';
import { LoadingSpinner, EmptyState } from '@/components/common/ThemedView';
import type { SearchFilters } from '@/types';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilters>({ page: 1, pageSize: 12 });
  const [showFilters, setShowFilters] = useState(false);

  const activeFilters: SearchFilters = { ...filters, query: query || undefined };
  const { data, isLoading } = useSearchArtworks(activeFilters);

  const applyFilter = (key: keyof SearchFilters, value: any) => {
    setFilters((f) => ({ ...f, [key]: value, page: 1 }));
  };

  const clearFilters = () => {
    setFilters({ page: 1, pageSize: 12 });
    setQuery('');
  };

  const hasFilters = !!(filters.artworkType || filters.sortBy || filters.minPrice || filters.maxPrice);

  return (
    <View style={styles.bg}>
      <SafeAreaView style={{ flex: 1 }}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Search Artworks</Text>
          {data && <Text style={styles.count}>{data.totalCount} results</Text>}
        </View>

        {/* Search bar */}
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={18} color={COLORS.stone[400]} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by title, artist…"
              placeholderTextColor={COLORS.stone[500]}
              value={query}
              onChangeText={setQuery}
              returnKeyType="search"
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => setQuery('')}>
                <Ionicons name="close-circle" size={18} color={COLORS.stone[400]} />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity
            onPress={() => setShowFilters(true)}
            style={[styles.filterBtn, hasFilters && styles.filterBtnActive]}
          >
            <Ionicons name="options-outline" size={20} color={hasFilters ? COLORS.gallery[300] : COLORS.stone[300]} />
          </TouchableOpacity>
        </View>

        {/* Active filter chips */}
        {hasFilters && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            {filters.artworkType && (
              <View style={styles.chip}>
                <Text style={styles.chipText}>{filters.artworkType}</Text>
                <TouchableOpacity onPress={() => applyFilter('artworkType', undefined)}>
                  <Ionicons name="close" size={12} color={COLORS.gallery[300]} />
                </TouchableOpacity>
              </View>
            )}
            {filters.sortBy && (
              <View style={styles.chip}>
                <Text style={styles.chipText}>{SORT_OPTIONS.find((s) => s.value === filters.sortBy)?.label}</Text>
                <TouchableOpacity onPress={() => applyFilter('sortBy', undefined)}>
                  <Ionicons name="close" size={12} color={COLORS.gallery[300]} />
                </TouchableOpacity>
              </View>
            )}
            <TouchableOpacity onPress={clearFilters} style={styles.clearBtn}>
              <Text style={styles.clearText}>Clear all</Text>
            </TouchableOpacity>
          </ScrollView>
        )}

        {isLoading ? (
          <LoadingSpinner message="Searching…" />
        ) : !data?.items?.length ? (
          <EmptyState
            icon="🔍"
            title="No artworks found"
            subtitle={query ? `No results for "${query}"` : 'Try adjusting your filters'}
            action={{ label: 'Clear filters', onPress: clearFilters }}
          />
        ) : (
          <FlatList
            data={data.items}
            keyExtractor={(item) => item.id}
            numColumns={2}
            contentContainerStyle={styles.grid}
            columnWrapperStyle={{ gap: SPACING.sm }}
            ItemSeparatorComponent={() => <View style={{ height: SPACING.sm }} />}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => <ArtworkCard artwork={item} style={{ flex: 1 }} />}
          />
        )}
      </SafeAreaView>

      {/* Filters Modal */}
      <Modal visible={showFilters} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalBg}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filters</Text>
            <TouchableOpacity onPress={() => setShowFilters(false)}>
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.modalContent}>
            <Text style={styles.filterSection}>Artwork Type</Text>
            <View style={styles.filterGrid}>
              {ARTWORK_TYPES.map((t) => (
                <TouchableOpacity
                  key={t.value}
                  onPress={() => applyFilter('artworkType', filters.artworkType === t.value ? undefined : t.value)}
                  style={[styles.filterOption, filters.artworkType === t.value && styles.filterOptionActive]}
                >
                  <Text style={[styles.filterOptionText, filters.artworkType === t.value && styles.filterOptionTextActive]}>
                    {t.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.filterSection}>Sort By</Text>
            <View style={styles.filterGrid}>
              {SORT_OPTIONS.map((s) => (
                <TouchableOpacity
                  key={s.value}
                  onPress={() => applyFilter('sortBy', filters.sortBy === s.value ? undefined : s.value)}
                  style={[styles.filterOption, filters.sortBy === s.value && styles.filterOptionActive]}
                >
                  <Text style={[styles.filterOptionText, filters.sortBy === s.value && styles.filterOptionTextActive]}>
                    {s.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
          <TouchableOpacity onPress={() => setShowFilters(false)} style={styles.applyBtn}>
            <Text style={styles.applyText}>Apply Filters</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingHorizontal: SPACING.md, paddingTop: SPACING.md, paddingBottom: SPACING.sm, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: FONT_SIZES['2xl'], fontWeight: '800', color: '#fff' },
  count: { fontSize: FONT_SIZES.sm, color: COLORS.stone[400] },
  searchRow: { paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm, flexDirection: 'row', gap: SPACING.sm },
  searchBox: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md, paddingVertical: 12,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  searchInput: { flex: 1, color: '#fff', fontSize: FONT_SIZES.md },
  filterBtn: {
    width: 46, height: 46, borderRadius: RADIUS.lg,
    backgroundColor: 'rgba(255,255,255,0.07)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  filterBtnActive: { borderColor: COLORS.gallery[500], backgroundColor: 'rgba(139,92,246,0.15)' },
  chips: { paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm, gap: 8 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(139,92,246,0.2)', paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: RADIUS.full, borderWidth: 1, borderColor: 'rgba(139,92,246,0.4)',
  },
  chipText: { fontSize: FONT_SIZES.xs, color: COLORS.gallery[300], fontWeight: '600' },
  clearBtn: { paddingHorizontal: 10, paddingVertical: 5 },
  clearText: { fontSize: FONT_SIZES.xs, color: COLORS.error, fontWeight: '600' },
  grid: { paddingHorizontal: SPACING.md, paddingBottom: 32 },
  // Modal
  modalBg: { flex: 1, backgroundColor: COLORS.background },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SPACING.lg, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  modalTitle: { fontSize: FONT_SIZES.xl, fontWeight: '700', color: '#fff' },
  modalContent: { padding: SPACING.lg, gap: SPACING.sm },
  filterSection: { fontSize: FONT_SIZES.base, fontWeight: '700', color: COLORS.stone[200], marginTop: SPACING.md, marginBottom: SPACING.sm },
  filterGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  filterOption: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.full,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
  },
  filterOptionActive: { borderColor: COLORS.gallery[500], backgroundColor: 'rgba(139,92,246,0.2)' },
  filterOptionText: { fontSize: FONT_SIZES.sm, color: COLORS.stone[300] },
  filterOptionTextActive: { color: COLORS.gallery[300], fontWeight: '600' },
  applyBtn: {
    margin: SPACING.lg, backgroundColor: COLORS.gallery[600],
    paddingVertical: 14, borderRadius: RADIUS.xl, alignItems: 'center',
  },
  applyText: { color: '#fff', fontWeight: '700', fontSize: FONT_SIZES.md },
});
