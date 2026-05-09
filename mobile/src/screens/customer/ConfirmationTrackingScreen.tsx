import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { RootState } from '../../store';
import { bookingService } from '../../services/booking.service';
import { CountdownTimer } from '../../components/vendor/CountdownTimer';
import { Button } from '../../components/common/Button';
import { colors, typography, spacing, borderRadius } from '../../theme';

export function ConfirmationTrackingScreen({ navigation, route }: any) {
  const { t } = useTranslation();
  const { bookingId } = route.params;
  const confirmationStatuses = useSelector((s: RootState) => s.booking.confirmationStatuses);
  const bookingStatus = useSelector((s: RootState) => s.booking.bookingStatus);
  const [bookingItems, setBookingItems] = useState<any[]>([]);

  useEffect(() => {
    bookingService.getBooking(bookingId).then((data: any) => {
      setBookingItems(data.items);
    });
  }, [bookingId]);

  const allConfirmed = bookingStatus === 'FULLY_CONFIRMED' || bookingStatus === 'PARTIALLY_CONFIRMED';

  const getStatusForItem = (item: any) => {
    const live = Object.values(confirmationStatuses).find((s: any) => s.vendorId === item.vendorId);
    return (live?.status ?? item.confirmationStatus) as string;
  };

  const statusIcon = (status: string) => {
    if (status === 'CONFIRMED') return { name: 'checkmark-circle', color: colors.success };
    if (status === 'DECLINED' || status === 'TIMEOUT') return { name: 'close-circle', color: colors.error };
    return { name: 'time-outline', color: colors.warning };
  };

  const statusLabel = (status: string) => {
    if (status === 'CONFIRMED') return t('booking.vendorConfirmed');
    if (status === 'DECLINED') return t('booking.vendorDeclined');
    if (status === 'TIMEOUT') return t('booking.vendorTimeout');
    return t('booking.vendorPending');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('booking.confirmationTracking')}</Text>
        {allConfirmed && (
          <View style={styles.successBanner}>
            <Ionicons name="checkmark-circle" size={24} color={colors.success} />
            <Text style={styles.successText}>
              {bookingStatus === 'FULLY_CONFIRMED'
                ? t('booking.allConfirmed')
                : t('booking.partiallyConfirmed')}
            </Text>
          </View>
        )}
      </View>

      <FlatList
        data={bookingItems}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.lg }}
        renderItem={({ item }) => {
          const status = getStatusForItem(item);
          const icon = statusIcon(status);
          const liveStatus = confirmationStatuses[item.id];

          return (
            <View style={styles.itemCard}>
              <View style={styles.itemHeader}>
                <Text style={styles.category}>{t(`categories.${item.category}`)}</Text>
                <CountdownTimer
                  deadlineIso={item.confirmationDeadline}
                  size="sm"
                />
              </View>

              <View style={styles.statusRow}>
                <Ionicons name={icon.name as any} size={20} color={icon.color} />
                <Text style={[styles.statusText, { color: icon.color }]}>
                  {statusLabel(status)}
                </Text>
              </View>

              {liveStatus?.replacement && (
                <TouchableOpacity style={styles.replacementBanner}>
                  <Text style={styles.replacementText}>
                    💡 {t('booking.replacementAvailable')}: {liveStatus.replacement.businessName}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          );
        }}
      />

      {allConfirmed && (
        <View style={styles.footer}>
          <Button
            title={t('booking.proceedToPayment')}
            onPress={() => navigation.navigate('Payment', { bookingId })}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { padding: spacing.lg },
  title: { ...typography.h1, color: colors.navy },
  successBanner: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    backgroundColor: colors.success + '15', borderRadius: 12,
    padding: spacing.md, marginTop: spacing.md,
  },
  successText: { ...typography.body, color: colors.success, fontWeight: '600' },
  itemCard: {
    backgroundColor: colors.white, borderRadius: borderRadius.lg,
    padding: spacing.md, marginBottom: spacing.md,
  },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  category: { ...typography.h3, color: colors.navy },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  statusText: { ...typography.body, fontWeight: '600' },
  replacementBanner: {
    backgroundColor: colors.primary + '15', borderRadius: 8,
    padding: spacing.sm, marginTop: spacing.sm,
  },
  replacementText: { ...typography.bodySmall, color: colors.primaryDark },
  footer: { padding: spacing.lg, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.border },
});
