import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView, FlatList, TouchableOpacity,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { vendorService } from '../../services/vendor.service';
import { bookingService } from '../../services/booking.service';
import { CountdownTimer } from '../../components/vendor/CountdownTimer';
import { colors, typography, spacing, borderRadius, shadows } from '../../theme';

export function VendorDashboardScreen({ navigation }: any) {
  const { t } = useTranslation();
  const [requests, setRequests] = useState<any[]>([]);
  const [stats, setStats] = useState({ pending: 0, confirmed: 0, totalEarnings: 0 });

  useEffect(() => {
    bookingService.getMyBookings().then((data: any) => {
      setRequests(data.filter((r: any) => r.confirmationStatus === 'PENDING'));
      setStats({
        pending: data.filter((r: any) => r.confirmationStatus === 'PENDING').length,
        confirmed: data.filter((r: any) => r.confirmationStatus === 'CONFIRMED').length,
        totalEarnings: 0,
      });
    });
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView>
        <Text style={styles.title}>{t('vendor.dashboard')}</Text>

        <View style={styles.statsRow}>
          {[
            { label: t('vendor.pendingRequests'), value: stats.pending, color: colors.warning },
            { label: t('vendor.confirmedBookings'), value: stats.confirmed, color: colors.success },
          ].map((stat) => (
            <View key={stat.label} style={[styles.statCard, { borderLeftColor: stat.color }]}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>{t('vendor.pendingRequests')}</Text>
        <FlatList
          data={requests}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.requestCard}
              onPress={() => navigation.navigate('RequestDetail', { requestId: item.id })}
            >
              <View style={styles.requestHeader}>
                <Text style={styles.requestDate}>{item.booking?.eventDate}</Text>
                <CountdownTimer
                  deadlineIso={item.confirmationDeadline}
                  size="sm"
                />
              </View>
              <Text style={styles.requestCategory}>
                {t(`categories.${item.category}`)}
              </Text>
              <Text style={styles.requestPrice}>
                SAR {Number(item.agreedPrice).toLocaleString()}
              </Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={{ paddingHorizontal: spacing.lg }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  title: { ...typography.h1, color: colors.navy, padding: spacing.lg },
  statsRow: { flexDirection: 'row', paddingHorizontal: spacing.lg, gap: spacing.md, marginBottom: spacing.lg },
  statCard: {
    flex: 1, backgroundColor: colors.white, borderRadius: borderRadius.md,
    padding: spacing.md, borderLeftWidth: 4, ...shadows.sm,
  },
  statValue: { ...typography.h1, color: colors.navy },
  statLabel: { ...typography.caption, color: colors.gray, marginTop: 4 },
  sectionTitle: { ...typography.h3, color: colors.navy, paddingHorizontal: spacing.lg, marginBottom: spacing.sm },
  requestCard: {
    backgroundColor: colors.white, borderRadius: borderRadius.lg,
    padding: spacing.md, marginBottom: spacing.md, ...shadows.sm,
  },
  requestHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xs },
  requestDate: { ...typography.body, color: colors.navy, fontWeight: '700' },
  requestCategory: { ...typography.bodySmall, color: colors.primary, fontWeight: '600' },
  requestPrice: { ...typography.body, color: colors.navy, fontWeight: '700', marginTop: 4 },
});
