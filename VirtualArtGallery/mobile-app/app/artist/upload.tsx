import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, Image,
  KeyboardAvoidingView, Platform, TextInput, Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, FONT_SIZES, RADIUS, ARTWORK_TYPES } from '@/utils/constants';
import { useCreateArtwork } from '@/hooks/useArtworks';
import { GradientButton } from '@/components/common/ThemedView';
import FormField from '@/components/common/FormField';
import Toast from 'react-native-toast-message';
import type { ArtworkType } from '@/types';

export default function UploadArtworkScreen() {
  const router = useRouter();
  const { mutate: createArtwork, isPending } = useCreateArtwork();

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState<string>('image/jpeg');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [artworkType, setArtworkType] = useState<ArtworkType>('Painting');
  const [dimensions, setDimensions] = useState('');
  const [materials, setMaterials] = useState('');
  const [year, setYear] = useState('');
  const [price, setPrice] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.9,
    });
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      setImageMime(result.assets[0].mimeType || 'image/jpeg');
    }
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = 'Title is required';
    if (!imageUri) e.image = 'Please select an image';
    if (price && isNaN(Number(price))) e.price = 'Enter a valid price';
    if (year && (isNaN(Number(year)) || Number(year) < 1000)) e.year = 'Enter a valid year';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleUpload = () => {
    if (!validate() || !imageUri) return;

    const formData = new FormData();
    formData.append('image', {
      uri: imageUri,
      type: imageMime,
      name: `artwork_${Date.now()}.jpg`,
    } as any);
    formData.append('title', title.trim());
    if (description) formData.append('description', description.trim());
    formData.append('artworkType', artworkType);
    if (dimensions) formData.append('dimensions', dimensions.trim());
    if (materials) formData.append('materials', materials.trim());
    if (year) formData.append('year', year);
    if (price) formData.append('price', price);

    createArtwork(
      { formData },
      {
        onSuccess: () => {
          router.push('/(artist)/artworks');
          setTitle(''); setDescription(''); setImageUri(null);
          setPrice(''); setYear(''); setDimensions(''); setMaterials('');
        },
      }
    );
  };

  return (
    <View style={styles.bg}>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
            <View style={styles.header}>
              <Text style={styles.title}>Upload Artwork</Text>
              <Text style={styles.subtitle}>Share your creation with the world</Text>
            </View>

            {/* Image Picker */}
            <TouchableOpacity onPress={pickImage} style={styles.imagePicker} activeOpacity={0.85}>
              {imageUri ? (
                <Image source={{ uri: imageUri }} style={styles.previewImage} resizeMode="cover" />
              ) : (
                <LinearGradient colors={['rgba(139,92,246,0.1)', 'rgba(109,40,217,0.05)']} style={styles.imagePlaceholder}>
                  <Ionicons name="cloud-upload-outline" size={40} color={COLORS.gallery[400]} />
                  <Text style={styles.imagePlaceholderText}>Tap to select image</Text>
                  <Text style={styles.imagePlaceholderSub}>JPG, PNG, WebP • Max 10MB</Text>
                </LinearGradient>
              )}
              {imageUri && (
                <View style={styles.changeImageOverlay}>
                  <Ionicons name="camera" size={22} color="#fff" />
                  <Text style={styles.changeImageText}>Change Image</Text>
                </View>
              )}
            </TouchableOpacity>
            {errors.image && <Text style={styles.fieldError}>{errors.image}</Text>}

            <View style={styles.form}>
              <FormField
                label="Title"
                value={title}
                onChangeText={setTitle}
                placeholder="e.g. Sunset Over the Bay"
                leftIcon="text-outline"
                error={errors.title}
                required
              />

              {/* Artwork Type */}
              <View style={styles.typeSection}>
                <Text style={styles.typeLabel}>Artwork Type</Text>
                <View style={styles.typeGrid}>
                  {ARTWORK_TYPES.map((t) => (
                    <TouchableOpacity
                      key={t.value}
                      onPress={() => setArtworkType(t.value as ArtworkType)}
                      style={[styles.typeBtn, artworkType === t.value && styles.typeBtnActive]}
                      activeOpacity={0.8}
                    >
                      <Text style={[styles.typeBtnText, artworkType === t.value && styles.typeBtnTextActive]}>
                        {t.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Description */}
              <View style={styles.textareaWrap}>
                <Text style={styles.textareaLabel}>Description (optional)</Text>
                <TextInput
                  style={styles.textarea}
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Tell the story behind this artwork…"
                  placeholderTextColor={COLORS.stone[500]}
                  multiline numberOfLines={4} textAlignVertical="top"
                />
              </View>

              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <FormField
                    label="Price (USD)"
                    value={price}
                    onChangeText={setPrice}
                    keyboardType="decimal-pad"
                    placeholder="0.00"
                    leftIcon="pricetag-outline"
                    error={errors.price}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <FormField
                    label="Year"
                    value={year}
                    onChangeText={setYear}
                    keyboardType="number-pad"
                    placeholder={String(new Date().getFullYear())}
                    leftIcon="calendar-outline"
                    error={errors.year}
                  />
                </View>
              </View>

              <FormField
                label="Dimensions"
                value={dimensions}
                onChangeText={setDimensions}
                placeholder='e.g. 24" × 36"'
                leftIcon="resize-outline"
              />

              <FormField
                label="Materials"
                value={materials}
                onChangeText={setMaterials}
                placeholder="e.g. Oil on canvas, Digital"
                leftIcon="color-palette-outline"
              />

              <GradientButton
                title={isPending ? 'Uploading…' : 'Upload Artwork'}
                onPress={handleUpload}
                loading={isPending}
                disabled={!imageUri || !title.trim()}
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: COLORS.background },
  header: { padding: SPACING.md, paddingBottom: 0 },
  title: { fontSize: FONT_SIZES['2xl'], fontWeight: '800', color: '#fff' },
  subtitle: { fontSize: FONT_SIZES.sm, color: COLORS.stone[400], marginTop: 3 },
  imagePicker: { margin: SPACING.md, borderRadius: RADIUS.xl, overflow: 'hidden', position: 'relative' },
  previewImage: { width: '100%', height: 220 },
  imagePlaceholder: {
    height: 180, alignItems: 'center', justifyContent: 'center', gap: SPACING.sm,
    borderWidth: 2, borderColor: 'rgba(139,92,246,0.3)', borderStyle: 'dashed', borderRadius: RADIUS.xl,
  },
  imagePlaceholderText: { fontSize: FONT_SIZES.base, color: COLORS.gallery[300], fontWeight: '600' },
  imagePlaceholderSub: { fontSize: FONT_SIZES.xs, color: COLORS.stone[500] },
  changeImageOverlay: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: 'rgba(0,0,0,0.55)', flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 10,
  },
  changeImageText: { color: '#fff', fontWeight: '600', fontSize: FONT_SIZES.sm },
  fieldError: { paddingHorizontal: SPACING.lg, color: COLORS.error, fontSize: FONT_SIZES.xs, marginTop: -SPACING.sm },
  form: { paddingHorizontal: SPACING.md, gap: SPACING.md, paddingBottom: SPACING.lg },
  typeSection: { gap: 8 },
  typeLabel: { fontSize: FONT_SIZES.sm, fontWeight: '600', color: COLORS.stone[200] },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  typeBtn: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: RADIUS.full, borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
  },
  typeBtnActive: { borderColor: COLORS.gallery[500], backgroundColor: 'rgba(139,92,246,0.2)' },
  typeBtnText: { fontSize: FONT_SIZES.sm, color: COLORS.stone[300], fontWeight: '600' },
  typeBtnTextActive: { color: COLORS.gallery[300] },
  textareaWrap: { gap: 6 },
  textareaLabel: { fontSize: FONT_SIZES.sm, fontWeight: '600', color: COLORS.stone[200] },
  textarea: {
    backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: RADIUS.lg,
    padding: SPACING.md, color: '#fff', fontSize: FONT_SIZES.base,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', minHeight: 110,
  },
  row: { flexDirection: 'row', gap: SPACING.sm },
});
