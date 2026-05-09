import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, Image, FlatList } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { vendorService } from '../../services/vendor.service';
import { addVendor, removeVendor } from '../../store/slices/booking.slice';
import { RootState } from '../../store';
import { Button } from '../../components/common/Button';
import { StarRating } from '../../components/vendor/StarRating';
import { colors, typography, spacing } from '../../theme';

export function VendorDetailScreen({ navigation, route }: any) {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const { vendorId } = route.params;
  const { selectedVendors } = useSelector((s: RootState) => s.booking);
  const [vendor, setVendor] = useState<any>(null);

  const isSelected = selectedVendors.some((v) => v.vendorId === vendorId);

  useEffect(() => {
    vendorService.getVendor(vendorId).then(setVendor as any);
  }, [vendorId]);

  if (!vendor) return null;

  const name = i18n.language === 'ar' ? vendor.businessNameAr : vendor.businessName;
  const description = i18n.language === 'ar' ? vendor.descriptionAr : vendor.description;

  const handleToggle = () => {
    if (isSelected) {
      dispatch(removeVendor(vendorId));
    } else {
      dispatch(
        addVendor({
          vendorId: vendor.id,
          businessName: vendor.businessName,
          category: vendor.category,
          agreedPrice: Number(vendor.basePrice),
          primaryPhoto: vendor.photos[0]?.url,
        }),
      );
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView>
        {vendor.photos[0] && (
          <Image source={{ uri: vendor.photos[0].url }} style={styles.hero} resizeMode="cover" />
        )}

        <View style={styles.content}>
          <Text style={styles.name}>{name}</Text>
          <View style={styles.ratingRow}>
            <StarRating rating={Number(vendor.overallRating)} size={18} />
            <Text style={styles.ratingText}>
              {Number(vendor.overallRating).toFixed(1)} ({vendor.totalReviews} {t('common.reviews')})
            </Text>
          </View>

          <Text style={styles.price}>
            {t('common.sar')} {Number(vendor.basePrice).toLocaleString()} {t('common.perEvent')}
          </Text>

          <Text style={styles.sectionTitle}>{t('common.reviews')}</Text>
          <Text style={styles.description}>{description}</Text>

          {vendor.reviews?.slice(0, 5).map((r: any) => (
            <View key={r.id} style={styles.reviewCard}>
              <StarRating rating={r.ratingOverall} size={14} />
              <Text style={styles.reviewText}>{r.comment}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title={isSelected ? t('booking.removeFromBooking') : t('booking.addToBooking')}
          onPress={handleToggle}
          variant={isSelected ? 'secondary' : 'primary'}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  hero: { width: '100%', height: 240 },
  content: { padding: spacing.lg },
  name: { ...typography.h1, color: colors.navy, marginBottom: spacing.xs },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  ratingText: { ...typography.bodySmall, color: colors.darkGray },
  price: { ...typography.h2, color: colors.primary, marginBottom: spacing.lg },
  sectionTitle: { ...typography.h3, color: colors.navy, marginBottom: spacing.sm },
  description: { ...typography.body, color: colors.darkGray, lineHeight: 24, marginBottom: spacing.lg },
  reviewCard: { backgroundColor: colors.lightGray, borderRadius: 12, padding: spacing.md, marginBottom: spacing.sm },
  reviewText: { ...typography.bodySmall, color: colors.darkGray, marginTop: spacing.xs },
  footer: { padding: spacing.lg, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.border },
});
