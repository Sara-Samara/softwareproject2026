import React, { useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity, Image, Modal,
  TextInput, Switch, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, RADIUS } from '@/utils/constants';
import { useMyCollections, useCreateCollection, useDeleteCollection } from '@/hooks/index';
import { formatDate } from '@/utils/helpers';
import { LoadingSpinner, EmptyState, GradientButton } from '@/components/common/ThemedView';
import FormField from '@/components/common/FormField';
import type { Collection } from '@/types';

function CollectionCard({ collection, onEdit, onDelete }: {
  collection: Collection;
  onEdit?: () => void;
  onDelete?: () => void;
}) {
  const router = useRouter();
  const preview = collection.items.slice(0, 4);

  return (
    <TouchableOpacity
      onPress={() => router.push(`/collections/${collection.id}`)}
      style={styles.collCard}
      activeOpacity={0.85}
    >
      {/* Cover */}
      <View style={styles.collCover}>
        {collection.coverImageUrl ? (
          <Image source={{ uri: collection.coverImageUrl }} style={styles.collCoverImg} />
        ) : (
          <View style={styles.collCoverPlaceholder}>
            <Ionicons name="bookmark" size={28} color={COLORS.stone[600]} />
          </View>
        )}
        <View style={styles.collBadgesRow}>
          <View style={styles.collBadge}>
            <Text style={styles.collBadgeText}>{collection.itemCount} items</Text>
          </View>
          <View style={[styles.collBadge, { backgroundColor: collection.isPublic ? 'rgba(34,197,94,0.5)' : 'rgba(120,113,108,0.5)' }]}>
            <Ionicons name={collection.isPublic ? 'globe-outline' : 'lock-closed-outline'} size={10} color="#fff" />
            <Text style={styles.collBadgeText}>{collection.isPublic ? 'Public' : 'Private'}</Text>
          </View>
        </View>
      </View>

      {/* Info */}
      <View style={styles.collInfo}>
        <Text style={styles.collName} numberOfLines={1}>{collection.name}</Text>
        {collection.description && (
          <Text style={styles.collDesc} numberOfLines={2}>{collection.description}</Text>
        )}
        <Text style={styles.collDate}>{formatDate(collection.createdAt)}</Text>

        {/* Preview thumbnails */}
        {preview.length > 0 && (
          <View style={styles.thumbRow}>
            {preview.map((item, idx) => (
              <View key={item.id} style={[styles.thumb, { zIndex: preview.length - idx, marginLeft: idx > 0 ? -8 : 0 }]}>
                <Image source={{ uri: item.imageUrl }} style={styles.thumbImg} />
              </View>
            ))}
          </View>
        )}

        {/* Actions */}
        {(onEdit || onDelete) && (
          <View style={styles.collActions}>
            {onEdit && (
              <TouchableOpacity onPress={onEdit} style={styles.collActionBtn}>
                <Ionicons name="pencil-outline" size={16} color={COLORS.stone[400]} />
              </TouchableOpacity>
            )}
            {onDelete && (
              <TouchableOpacity onPress={onDelete} style={styles.collActionBtn}>
                <Ionicons name="trash-outline" size={16} color={COLORS.error} />
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

export default function CollectionsScreen() {
  const router = useRouter();
  const { data: collections, isLoading } = useMyCollections();
  const { mutate: createCollection, isPending } = useCreateCollection();
  const { mutate: deleteCollection } = useDeleteCollection();
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(true);

  const handleCreate = () => {
    if (!name.trim()) return;
    createCollection(
      { name: name.trim(), description: description.trim() || undefined, isPublic },
      { onSuccess: () => { setShowCreate(false); setName(''); setDescription(''); setIsPublic(true); } }
    );
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert('Delete Collection', `Delete "${name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteCollection(id) },
    ]);
  };

  return (
    <View style={styles.bg}>
      <SafeAreaView style={{ flex: 1 }}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.title}>Collections</Text>
          <TouchableOpacity onPress={() => setShowCreate(true)} style={styles.addBtn}>
            <Ionicons name="add" size={24} color={COLORS.gallery[400]} />
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <LoadingSpinner message="Loading collections…" />
        ) : !collections?.length ? (
          <EmptyState
            icon="📚"
            title="No collections yet"
            subtitle="Organize your favorite artworks into collections"
            action={{ label: 'Create Collection', onPress: () => setShowCreate(true) }}
          />
        ) : (
          <FlatList
            data={collections}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <CollectionCard
                collection={item}
                onDelete={() => handleDelete(item.id, item.name)}
              />
            )}
            ItemSeparatorComponent={() => <View style={{ height: SPACING.sm }} />}
          />
        )}
      </SafeAreaView>

      {/* Create Modal */}
      <Modal visible={showCreate} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalBg}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>New Collection</Text>
            <TouchableOpacity onPress={() => setShowCreate(false)}>
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
          <View style={styles.modalBody}>
            <FormField label="Collection Name" value={name} onChangeText={setName}
              placeholder="e.g. My Favorites, Summer Vibes" leftIcon="bookmark-outline" />
            <View style={styles.textareaWrap}>
              <Text style={styles.textareaLabel}>Description (optional)</Text>
              <TextInput
                style={styles.textarea}
                value={description}
                onChangeText={setDescription}
                placeholder="What's this collection about?"
                placeholderTextColor={COLORS.stone[500]}
                multiline numberOfLines={3} textAlignVertical="top"
              />
            </View>
            <View style={styles.switchRow}>
              <View>
                <Text style={styles.switchLabel}>Public Collection</Text>
                <Text style={styles.switchSub}>Anyone can view this collection</Text>
              </View>
              <Switch
                value={isPublic}
                onValueChange={setIsPublic}
                trackColor={{ false: COLORS.stone[700], true: COLORS.gallery[600] }}
                thumbColor="#fff"
              />
            </View>
            <GradientButton title="Create Collection" onPress={handleCreate} loading={isPending} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, gap: SPACING.sm },
  backBtn: { padding: 8 },
  title: { flex: 1, fontSize: FONT_SIZES.xl, fontWeight: '700', color: '#fff' },
  addBtn: { padding: 8 },
  list: { padding: SPACING.md, paddingBottom: 32 },
  collCard: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, overflow: 'hidden',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
  },
  collCover: { height: 130, position: 'relative' },
  collCoverImg: { width: '100%', height: '100%' },
  collCoverPlaceholder: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.surfaceLight,
  },
  collBadgesRow: { position: 'absolute', top: 10, right: 10, flexDirection: 'row', gap: 6 },
  collBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full,
  },
  collBadgeText: { color: '#fff', fontSize: 10, fontWeight: '600' },
  collInfo: { padding: SPACING.md, gap: 4 },
  collName: { fontSize: FONT_SIZES.base, fontWeight: '700', color: '#fff' },
  collDesc: { fontSize: FONT_SIZES.xs, color: COLORS.stone[400], lineHeight: 18 },
  collDate: { fontSize: 10, color: COLORS.stone[500] },
  thumbRow: { flexDirection: 'row', marginTop: SPACING.sm },
  thumb: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: COLORS.surface, overflow: 'hidden' },
  thumbImg: { width: '100%', height: '100%' },
  collActions: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.sm, paddingTop: SPACING.sm, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)' },
  collActionBtn: { padding: 6 },
  modalBg: { flex: 1, backgroundColor: COLORS.background },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SPACING.lg, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  modalTitle: { fontSize: FONT_SIZES.xl, fontWeight: '700', color: '#fff' },
  modalBody: { padding: SPACING.lg, gap: SPACING.md },
  textareaWrap: { gap: 6 },
  textareaLabel: { fontSize: FONT_SIZES.sm, fontWeight: '600', color: COLORS.stone[200] },
  textarea: {
    backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: RADIUS.lg,
    padding: SPACING.md, color: '#fff', fontSize: FONT_SIZES.base,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', minHeight: 90,
  },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  switchLabel: { fontSize: FONT_SIZES.base, fontWeight: '600', color: '#fff' },
  switchSub: { fontSize: FONT_SIZES.xs, color: COLORS.stone[400], marginTop: 2 },
});
