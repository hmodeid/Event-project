import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store';
import { addVendor, removeVendor } from '../../store/slices/booking.slice';
import { vendorService } from '../../services/vendor.service';
import { VendorCard } from '../../components/vendor/VendorCard';
import { Button } from '../../components/common/Button';
import { colors, typography, spacing } from '../../theme';
import { SERVICE_CATEGORIES } from '@eventful/shared';

export function VendorListScreen({ navigation }: any) {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const { selectedDate, selectedVendors } = useSelector((s: RootState) => s.booking);
  const [vendors, setVendors] = useState<any[]>([]);
  const [activeCategory, setActiveCategory] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadVendors();
  }, [selectedDate, activeCategory]);

  const loadVendors = async () => {
    if (!selectedDate) return;
    setLoading(true);
    try {
      const data = await vendorService.listAvailable(selectedDate, activeCategory);
      setVendors(data as any[]);
    } catch (e) {
      setVendors([]);
    } finally {
      setLoading(false);
    }
  };

  const isSelected = (vendorId: string) =>
    selectedVendors.some((v) => v.vendorId === vendorId);

  const toggleVendor = (vendor: any) => {
    if (isSelected(vendor.id)) {
      dispatch(removeVendor(vendor.id));
    } else {
      dispatch(
        addVendor({
          vendorId: vendor.id,
          businessName: vendor.businessName,
          category: vendor.category,
          agreedPrice: Number(vendor.basePrice),
          primaryPhoto: vendor.primaryPhoto,
        }),
      );
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>{selectedDate}</Text>
        <Text style={styles.subtitle}>
          {vendors.length} {t('vendor.profile')}s available
        </Text>
      </View>

      <FlatList
        horizontal
        data={[{ key: undefined, labelEn: 'All', labelAr: 'الكل', icon: '🌟' }, ...SERVICE_CATEGORIES]}
        keyExtractor={(item: any) => item.key ?? 'all'}
        renderItem={({ item }: any) => (
          <TouchableOpacity
            onPress={() => setActiveCategory(item.key)}
            style={[styles.chip, activeCategory === item.key && styles.chipActive]}
          >
            <Text style={[styles.chipText, activeCategory === item.key && styles.chipTextActive]}>
              {item.icon} {i18n.language === 'ar' ? item.labelAr : item.labelEn}
            </Text>
          </TouchableOpacity>
        )}
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.sm }}
        showsHorizontalScrollIndicator={false}
      />

      <FlatList
        data={vendors}
        keyExtractor={(v) => v.id}
        renderItem={({ item }) => (
          <VendorCard
            {...item}
            isSelected={isSelected(item.id)}
            onPress={() => navigation.navigate('VendorDetail', { vendorId: item.id })}
            onSelect={() => toggleVendor(item)}
          />
        )}
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: 100 }}
      />

      {selectedVendors.length > 0 && (
        <View style={styles.cartBar}>
          <Text style={styles.cartCount}>{selectedVendors.length} selected</Text>
          <Button
            title={t('booking.yourBooking')}
            onPress={() => navigation.navigate('BookingCart')}
            fullWidth={false}
            style={{ paddingHorizontal: spacing.lg, height: 40 }}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  title: { ...typography.h1, color: colors.navy },
  subtitle: { ...typography.bodySmall, color: colors.gray, marginBottom: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md, paddingVertical: 8,
    borderRadius: 20, backgroundColor: colors.lightGray, marginRight: spacing.sm,
  },
  chipActive: { backgroundColor: colors.navy },
  chipText: { ...typography.bodySmall, color: colors.darkGray, fontWeight: '600' },
  chipTextActive: { color: colors.white },
  cartBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: colors.white, paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'space-between',
    borderTopWidth: 1, borderTopColor: colors.border,
  },
  cartCount: { ...typography.body, color: colors.navy, fontWeight: '700' },
});
