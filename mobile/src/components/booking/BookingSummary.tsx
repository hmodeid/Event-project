import React from 'react';
import { View, Text, StyleSheet, I18nManager } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { SelectedVendor } from '../../store/slices/booking.slice';

interface BookingSummaryProps {
  vendors: SelectedVendor[];
  confirmationStatuses?: Record<string, { status: string }>;
  showTotal?: boolean;
}

export function BookingSummary({ vendors, confirmationStatuses, showTotal = true }: BookingSummaryProps) {
  const { t, i18n } = useTranslation();
  const total = vendors.reduce((sum, v) => sum + v.agreedPrice, 0);
  const isRTL = I18nManager.isRTL;

  const statusColor = (status?: string) => {
    if (status === 'CONFIRMED') return colors.success;
    if (status === 'DECLINED' || status === 'TIMEOUT') return colors.error;
    return colors.warning;
  };

  const statusIcon = (status?: string) => {
    if (status === 'CONFIRMED') return 'checkmark-circle';
    if (status === 'DECLINED' || status === 'TIMEOUT') return 'close-circle';
    return 'time';
  };

  const statusLabel = (status?: string) => {
    if (status === 'CONFIRMED') return t('booking.vendorConfirmed');
    if (status === 'DECLINED') return t('booking.vendorDeclined');
    if (status === 'TIMEOUT') return t('booking.vendorTimeout');
    return t('booking.vendorPending');
  };

  return (
    <View>
      {vendors.map((vendor) => {
        const itemStatus = confirmationStatuses
          ? Object.values(confirmationStatuses).find((s: any) => s.vendorId === vendor.vendorId)
          : undefined;

        return (
          <View key={vendor.vendorId} style={[styles.row, isRTL && styles.rtlRow]}>
            <View style={styles.vendorInfo}>
              <Text style={[styles.categoryBadge]}>
                {t(`categories.${vendor.category}`)}
              </Text>
              <Text style={styles.vendorName} numberOfLines={1}>
                {vendor.businessName}
              </Text>
              {itemStatus && (
                <View style={styles.statusRow}>
                  <Ionicons
                    name={statusIcon(itemStatus.status) as any}
                    size={14}
                    color={statusColor(itemStatus.status)}
                  />
                  <Text style={[styles.statusText, { color: statusColor(itemStatus.status) }]}>
                    {statusLabel(itemStatus.status)}
                  </Text>
                </View>
              )}
            </View>
            <Text style={styles.price}>
              {vendor.agreedPrice.toLocaleString()} {t('common.sar')}
            </Text>
          </View>
        );
      })}

      {showTotal && (
        <View style={[styles.totalRow, isRTL && styles.rtlRow]}>
          <Text style={styles.totalLabel}>{t('booking.totalAmount')}</Text>
          <Text style={styles.totalAmount}>
            {total.toLocaleString()} {t('common.sar')}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rtlRow: { flexDirection: 'row-reverse' },
  vendorInfo: { flex: 1, marginRight: spacing.sm },
  categoryBadge: {
    ...typography.caption,
    color: colors.primaryDark,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  vendorName: { ...typography.body, color: colors.navy, marginTop: 2 },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 4 },
  statusText: { ...typography.caption, fontWeight: '600' },
  price: { ...typography.body, color: colors.navy, fontWeight: '700' },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: spacing.md,
    marginTop: spacing.xs,
  },
  totalLabel: { ...typography.h3, color: colors.navy },
  totalAmount: { ...typography.h3, color: colors.primary, fontWeight: '700' },
});
