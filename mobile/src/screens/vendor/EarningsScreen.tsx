import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, FlatList } from 'react-native';
import { useTranslation } from 'react-i18next';
import { api } from '../../services/api';
import { colors, typography, spacing, borderRadius, shadows } from '../../theme';

export function EarningsScreen() {
  const { t } = useTranslation();
  const [splits, setSplits] = useState<any[]>([]);
  const [totals, setTotals] = useState({ gross: 0, net: 0, pending: 0 });

  useEffect(() => {
    // In production this would call a dedicated earnings endpoint
    setSplits([]);
    setTotals({ gross: 0, net: 0, pending: 0 });
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView>
        <Text style={styles.title}>{t('vendor.earnings')}</Text>

        <View style={styles.statsGrid}>
          {[
            { label: t('vendor.totalEarnings'), value: totals.gross, color: colors.navy },
            { label: t('vendor.netEarnings'), value: totals.net, color: colors.success },
            { label: t('vendor.pendingPayout'), value: totals.pending, color: colors.warning },
          ].map((stat) => (
            <View key={stat.label} style={styles.statCard}>
              <Text style={[styles.statValue, { color: stat.color }]}>
                SAR {stat.value.toLocaleString()}
              </Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Transaction History</Text>
        {splits.length === 0 ? (
          <Text style={styles.empty}>No payouts yet</Text>
        ) : (
          <FlatList
            data={splits}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View style={styles.splitCard}>
                <Text style={styles.splitDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
                <Text style={styles.splitNet}>SAR {Number(item.netAmount).toLocaleString()}</Text>
              </View>
            )}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  title: { ...typography.h1, color: colors.navy, padding: spacing.lg },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: spacing.lg, gap: spacing.md, marginBottom: spacing.xl },
  statCard: {
    flex: 1, minWidth: '45%', backgroundColor: colors.white,
    borderRadius: borderRadius.md, padding: spacing.md, ...shadows.sm,
  },
  statValue: { ...typography.h2, fontWeight: '700' },
  statLabel: { ...typography.caption, color: colors.gray, marginTop: 4 },
  sectionTitle: { ...typography.h3, color: colors.navy, paddingHorizontal: spacing.lg, marginBottom: spacing.sm },
  empty: { ...typography.body, color: colors.gray, textAlign: 'center', paddingTop: spacing.xl },
  splitCard: {
    flexDirection: 'row', justifyContent: 'space-between',
    backgroundColor: colors.white, marginHorizontal: spacing.lg,
    marginBottom: spacing.sm, borderRadius: borderRadius.md, padding: spacing.md,
  },
  splitDate: { ...typography.body, color: colors.darkGray },
  splitNet: { ...typography.body, color: colors.success, fontWeight: '700' },
});
