import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, RADIUS, SPACING, FONT_SIZES } from '@/utils/constants';

// ── Screen Container ──────────────────────────────────────────────────────────
export const ScreenContainer: React.FC<{
  children: React.ReactNode;
  style?: object;
  padded?: boolean;
}> = ({ children, style, padded = true }) => (
  <View style={[styles.screen, padded && styles.padded, style]}>{children}</View>
);

// ── Card ──────────────────────────────────────────────────────────────────────
export const Card: React.FC<{
  children: React.ReactNode;
  style?: object;
  onPress?: () => void;
}> = ({ children, style, onPress }) => {
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed, style]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
};

// ── Glass Card ────────────────────────────────────────────────────────────────
export const GlassCard: React.FC<{ children: React.ReactNode; style?: object; onPress?: () => void }> = ({
  children, style, onPress,
}) => {
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [styles.glassCard, pressed && styles.pressed, style]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.glassCard, style]}>{children}</View>;
};

// ── Gradient Button ───────────────────────────────────────────────────────────
export const GradientButton: React.FC<{
  onPress: () => void;
  title: string;
  loading?: boolean;
  disabled?: boolean;
  style?: object;
  small?: boolean;
}> = ({ onPress, title, loading, disabled, style, small }) => (
  <TouchableOpacity
    onPress={onPress}
    disabled={disabled || loading}
    activeOpacity={0.8}
    style={[styles.gradientBtnWrapper, style]}
  >
    <LinearGradient
      colors={['#8b5cf6', '#7c3aed']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={[styles.gradientBtn, small && styles.gradientBtnSmall, (disabled || loading) && styles.disabled]}
    >
      {loading ? (
        <ActivityIndicator color="#fff" size="small" />
      ) : (
        <Text style={[styles.gradientBtnText, small && styles.gradientBtnTextSmall]}>{title}</Text>
      )}
    </LinearGradient>
  </TouchableOpacity>
);

// ── Outline Button ────────────────────────────────────────────────────────────
export const OutlineButton: React.FC<{
  onPress: () => void;
  title: string;
  loading?: boolean;
  disabled?: boolean;
  style?: object;
  danger?: boolean;
}> = ({ onPress, title, loading, disabled, style, danger }) => (
  <TouchableOpacity
    onPress={onPress}
    disabled={disabled || loading}
    activeOpacity={0.8}
    style={[
      styles.outlineBtn,
      danger && styles.outlineBtnDanger,
      (disabled || loading) && styles.disabled,
      style,
    ]}
  >
    {loading ? (
      <ActivityIndicator color={danger ? COLORS.error : COLORS.gallery[500]} size="small" />
    ) : (
      <Text style={[styles.outlineBtnText, danger && styles.outlineBtnTextDanger]}>{title}</Text>
    )}
  </TouchableOpacity>
);

// ── Section Header ────────────────────────────────────────────────────────────
export const SectionHeader: React.FC<{
  title: string;
  subtitle?: string;
  action?: { label: string; onPress: () => void };
}> = ({ title, subtitle, action }) => (
  <View style={styles.sectionHeader}>
    <View style={styles.sectionHeaderLeft}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle && <Text style={styles.sectionSubtitle}>{subtitle}</Text>}
    </View>
    {action && (
      <TouchableOpacity onPress={action.onPress}>
        <Text style={styles.sectionAction}>{action.label}</Text>
      </TouchableOpacity>
    )}
  </View>
);

// ── Empty State ───────────────────────────────────────────────────────────────
export const EmptyState: React.FC<{
  icon: string;
  title: string;
  subtitle?: string;
  action?: { label: string; onPress: () => void };
}> = ({ icon, title, subtitle, action }) => (
  <View style={styles.emptyState}>
    <Text style={styles.emptyIcon}>{icon}</Text>
    <Text style={styles.emptyTitle}>{title}</Text>
    {subtitle && <Text style={styles.emptySubtitle}>{subtitle}</Text>}
    {action && (
      <TouchableOpacity onPress={action.onPress} style={styles.emptyAction}>
        <Text style={styles.emptyActionText}>{action.label}</Text>
      </TouchableOpacity>
    )}
  </View>
);

// ── Loading Spinner ───────────────────────────────────────────────────────────
export const LoadingSpinner: React.FC<{ message?: string }> = ({ message }) => (
  <View style={styles.loading}>
    <ActivityIndicator color={COLORS.gallery[500]} size="large" />
    {message && <Text style={styles.loadingText}>{message}</Text>}
  </View>
);

// ── Divider ───────────────────────────────────────────────────────────────────
export const Divider: React.FC<{ style?: object }> = ({ style }) => (
  <View style={[styles.divider, style]} />
);

// ── Badge Chip ────────────────────────────────────────────────────────────────
export const BadgeChip: React.FC<{ label: string; color?: string; bg?: string }> = ({
  label, color = COLORS.gallery[400], bg = 'rgba(139,92,246,0.15)',
}) => (
  <View style={[styles.chip, { backgroundColor: bg }]}>
    <Text style={[styles.chipText, { color }]}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  padded: {
    paddingHorizontal: SPACING.md,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  glassCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  gradientBtnWrapper: { borderRadius: RADIUS.xl, overflow: 'hidden' },
  gradientBtn: {
    paddingVertical: 14,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  gradientBtnSmall: { paddingVertical: 10, paddingHorizontal: SPACING.md },
  gradientBtnText: { color: '#fff', fontWeight: '700', fontSize: FONT_SIZES.md },
  gradientBtnTextSmall: { fontSize: FONT_SIZES.sm },
  disabled: { opacity: 0.5 },
  outlineBtn: {
    borderWidth: 1.5,
    borderColor: COLORS.gallery[500],
    borderRadius: RADIUS.xl,
    paddingVertical: 13,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
  },
  outlineBtnDanger: { borderColor: COLORS.error },
  outlineBtnText: { color: COLORS.gallery[400], fontWeight: '600', fontSize: FONT_SIZES.md },
  outlineBtnTextDanger: { color: COLORS.error },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  sectionHeaderLeft: { flex: 1 },
  sectionTitle: { fontSize: FONT_SIZES.xl, fontWeight: '700', color: '#fff' },
  sectionSubtitle: { fontSize: FONT_SIZES.sm, color: COLORS.stone[400], marginTop: 2 },
  sectionAction: { fontSize: FONT_SIZES.sm, color: COLORS.gallery[400], fontWeight: '600' },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING['2xl'] },
  emptyIcon: { fontSize: 48, marginBottom: SPACING.md },
  emptyTitle: { fontSize: FONT_SIZES.xl, fontWeight: '700', color: '#fff', textAlign: 'center' },
  emptySubtitle: { fontSize: FONT_SIZES.base, color: COLORS.stone[400], textAlign: 'center', marginTop: SPACING.sm, lineHeight: 22 },
  emptyAction: {
    marginTop: SPACING.lg,
    backgroundColor: COLORS.gallery[600],
    paddingVertical: 10,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.full,
  },
  emptyActionText: { color: '#fff', fontWeight: '600' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.md },
  loadingText: { color: COLORS.stone[400], fontSize: FONT_SIZES.base },
  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.07)', marginVertical: SPACING.md },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    alignSelf: 'flex-start',
  },
  chipText: { fontSize: FONT_SIZES.xs, fontWeight: '600' },
});
