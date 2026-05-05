import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, FONT_SIZES, RADIUS } from '@/utils/constants';
import { useAnalyticsSummary, useSalesData, useInteractionsData } from '@/hooks/useArtworks';
import { formatPrice } from '@/utils/helpers';
import { LoadingSpinner } from '@/components/common/ThemedView';

function MetricCard({ icon, label, value, change, color }: {
  icon: string; label: string; value: string | number; change?: string; color: string;
}) {
  return (
    <View style={[styles.metricCard, { borderLeftColor: color }]}>
      <Text style={styles.metricIcon}>{icon}</Text>
      <View style={styles.metricContent}>
        <Text style={[styles.metricValue, { color }]}>{value}</Text>
        <Text style={styles.metricLabel}>{label}</Text>
        {change && <Text style={styles.metricChange}>{change}</Text>}
      </View>
    </View>
  );
}

function SimpleBarChart({ data, color, valueKey }: {
  data: any[];
  color: string;
  valueKey: string;
}) {
  if (!data || data.length === 0) return (
    <View style={styles.emptyChart}>
      <Text style={styles.emptyChartText}>No data available</Text>
    </View>
  );

  const maxVal = Math.max(...data.map((d) => d[valueKey] || 0), 1);

  return (
    <View style={styles.chart}>
      {data.map((item, idx) => {
        const val = item[valueKey] || 0;
        const barHeight = Math.max((val / maxVal) * 100, 2);
        return (
          <View key={idx} style={styles.barWrapper}>
            <Text style={styles.barValue}>
              {valueKey === 'total' ? `$${Number(val).toFixed(0)}` : val}
            </Text>
            <View style={styles.barTrack}>
              <LinearGradient
                colors={[color, color + '60']}
                style={[styles.bar, { height: `${barHeight}%` }]}
              />
            </View>
            <Text style={styles.barLabel} numberOfLines={1}>
              {item.month?.slice(5) || ''}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

export default function AnalyticsScreen() {
  const [months, setMonths] = useState(6);
  const { data: summary, isLoading } = useAnalyticsSummary();
  const { data: salesData } = useSalesData(months);
  const { data: interactionsData } = useInteractionsData(months);

  if (isLoading) return <LoadingSpinner message="Loading analytics…" />;

  return (
    <View style={styles.bg}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
          <View style={styles.header}>
            <Text style={styles.title}>Analytics</Text>
            <View style={styles.periodSelector}>
              {([3, 6, 12] as const).map((m) => (
                <TouchableOpacity
                  key={m}
                  onPress={() => setMonths(m)}
                  style={[styles.periodBtn, months === m && styles.periodBtnActive]}
                >
                  <Text style={[styles.periodBtnText, months === m && styles.periodBtnTextActive]}>
                    {m}mo
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {summary && (
            <>
              {/* Key Metrics */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Overview</Text>
                <View style={styles.metricsGrid}>
                  <MetricCard icon="🖼️" label="Artworks" value={summary.totalArtworks} color={COLORS.gallery[400]} />
                  <MetricCard icon="❤️" label="Total Likes" value={summary.totalLikes} color="#ef4444" />
                  <MetricCard icon="👥" label="Followers" value={summary.totalFollowers} color="#3b82f6" />
                  <MetricCard icon="⭐" label="Avg Rating" value={summary.averageRating.toFixed(1)} color={COLORS.gold} />
                  <MetricCard icon="💬" label="Reviews" value={summary.totalReviews} color="#a78bfa" />
                  <MetricCard icon="📦" label="Orders" value={summary.totalOrders} color="#f59e0b" />
                </View>
              </View>

              {/* Revenue highlight */}
              <View style={styles.revenueCard}>
                <View>
                  <Text style={styles.revenueLabel}>Total Revenue</Text>
                  <Text style={styles.revenueValue}>{formatPrice(summary.totalSales)}</Text>
                  <Text style={styles.revenueSub}>From {summary.totalOrders} orders</Text>
                </View>
                <LinearGradient colors={['#8b5cf6', '#6d28d9']} style={styles.revenueIcon}>
                  <Text style={{ fontSize: 28 }}>💰</Text>
                </LinearGradient>
              </View>

              {/* Sales Chart */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Sales (Last {months} months)</Text>
                <View style={styles.chartCard}>
                  <SimpleBarChart
                    data={salesData ?? []}
                    color="#22c55e"
                    valueKey="total"
                  />
                </View>
              </View>

              {/* Likes Chart */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Engagement (Last {months} months)</Text>
                <View style={styles.chartCard}>
                  <SimpleBarChart
                    data={interactionsData ?? []}
                    color="#ef4444"
                    valueKey="likes"
                  />
                </View>
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SPACING.md },
  title: { fontSize: FONT_SIZES['2xl'], fontWeight: '800', color: '#fff' },
  periodSelector: { flexDirection: 'row', gap: 6 },
  periodBtn: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.full,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
  },
  periodBtnActive: { backgroundColor: 'rgba(139,92,246,0.2)', borderColor: COLORS.gallery[500] },
  periodBtnText: { fontSize: FONT_SIZES.xs, color: COLORS.stone[400], fontWeight: '600' },
  periodBtnTextActive: { color: COLORS.gallery[300] },
  section: { paddingHorizontal: SPACING.md, marginBottom: SPACING.lg },
  sectionTitle: { fontSize: FONT_SIZES.lg, fontWeight: '700', color: '#fff', marginBottom: SPACING.md },
  metricsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  metricCard: {
    flex: 1, minWidth: '46%', flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, padding: SPACING.md,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
    borderLeftWidth: 3,
  },
  metricIcon: { fontSize: 22 },
  metricContent: { flex: 1 },
  metricValue: { fontSize: FONT_SIZES.xl, fontWeight: '800' },
  metricLabel: { fontSize: FONT_SIZES.xs, color: COLORS.stone[400] },
  metricChange: { fontSize: 10, color: '#22c55e', marginTop: 1 },
  revenueCard: {
    marginHorizontal: SPACING.md, marginBottom: SPACING.lg,
    backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, padding: SPACING.lg,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 1, borderColor: 'rgba(34,197,94,0.2)',
  },
  revenueLabel: { fontSize: FONT_SIZES.sm, color: COLORS.stone[400] },
  revenueValue: { fontSize: FONT_SIZES['3xl'], fontWeight: '800', color: '#22c55e' },
  revenueSub: { fontSize: FONT_SIZES.xs, color: COLORS.stone[500], marginTop: 2 },
  revenueIcon: { width: 60, height: 60, borderRadius: RADIUS.xl, alignItems: 'center', justifyContent: 'center' },
  chartCard: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, padding: SPACING.md,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
  },
  chart: { flexDirection: 'row', alignItems: 'flex-end', height: 140, gap: 6 },
  barWrapper: { flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end', gap: 4 },
  barValue: { fontSize: 9, color: COLORS.stone[400], textAlign: 'center' },
  barTrack: { flex: 1, width: '100%', justifyContent: 'flex-end', maxHeight: 100 },
  bar: { width: '100%', borderRadius: RADIUS.sm, minHeight: 3 },
  barLabel: { fontSize: 9, color: COLORS.stone[500], textAlign: 'center' },
  emptyChart: { height: 120, alignItems: 'center', justifyContent: 'center' },
  emptyChartText: { color: COLORS.stone[500], fontSize: FONT_SIZES.sm },
});
