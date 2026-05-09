import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, I18nManager } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, borderRadius, shadows, spacing } from '../../theme';

interface VendorCardProps {
  id: string;
  businessName: string;
  businessNameAr: string;
  category: string;
  basePrice: number;
  overallRating: number;
  totalReviews: number;
  primaryPhoto?: string;
  isSelected?: boolean;
  onPress: () => void;
  onSelect?: () => void;
}

export function VendorCard({
  businessName,
  businessNameAr,
  category,
  basePrice,
  overallRating,
  totalReviews,
  primaryPhoto,
  isSelected,
  onPress,
  onSelect,
}: VendorCardProps) {
  const { i18n, t } = useTranslation();
  const isRTL = I18nManager.isRTL;
  const displayName = i18n.language === 'ar' ? businessNameAr : businessName;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9} style={styles.container}>
      {primaryPhoto ? (
        <Image source={{ uri: primaryPhoto }} style={styles.photo} resizeMode="cover" />
      ) : (
        <View style={[styles.photo, styles.photoPlaceholder]}>
          <Ionicons name="image-outline" size={32} color={colors.gray} />
        </View>
      )}

      <View style={styles.content}>
        <View style={styles.row}>
          <Text style={[styles.name, isRTL && styles.rtlText]} numberOfLines={1}>
            {displayName}
          </Text>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{t(`categories.${category}`)}</Text>
          </View>
        </View>

        <View style={[styles.row, styles.meta]}>
          <View style={styles.rating}>
            <Ionicons name="star" size={14} color={colors.primary} />
            <Text style={styles.ratingText}>
              {overallRating.toFixed(1)} ({totalReviews} {t('common.reviews')})
            </Text>
          </View>
          <Text style={styles.price}>
            {basePrice.toLocaleString()} {t('common.sar')}
          </Text>
        </View>

        {onSelect && (
          <TouchableOpacity
            onPress={onSelect}
            style={[styles.selectBtn, isSelected && styles.selectedBtn]}
          >
            <Text style={[styles.selectText, isSelected && styles.selectedText]}>
              {isSelected ? `✓ ${t('booking.addToBooking')}` : t('booking.addToBooking')}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
    overflow: 'hidden',
    ...shadows.sm,
  },
  photo: { width: '100%', height: 160 },
  photoPlaceholder: {
    backgroundColor: colors.lightGray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { padding: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  meta: { marginTop: spacing.xs },
  name: { ...typography.h3, color: colors.navy, flex: 1, marginRight: spacing.sm },
  rtlText: { textAlign: 'right' },
  categoryBadge: {
    backgroundColor: colors.primaryLight + '30',
    borderRadius: borderRadius.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  categoryText: { ...typography.caption, color: colors.primaryDark, fontWeight: '600' },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { ...typography.bodySmall, color: colors.darkGray },
  price: { ...typography.body, color: colors.navy, fontWeight: '700' },
  selectBtn: {
    marginTop: spacing.sm,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: borderRadius.md,
    paddingVertical: 8,
    alignItems: 'center',
  },
  selectedBtn: { backgroundColor: colors.primary },
  selectText: { ...typography.button, color: colors.primary, fontSize: 14 },
  selectedText: { color: colors.white },
});
