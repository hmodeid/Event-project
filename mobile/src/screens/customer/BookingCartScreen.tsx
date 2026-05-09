import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSelector, useDispatch } from 'react-redux';
import { Picker } from '@react-native-picker/picker';
import { RootState } from '../../store';
import { setActiveBooking } from '../../store/slices/booking.slice';
import { bookingService } from '../../services/booking.service';
import { socketService } from '../../services/socket.service';
import { Button } from '../../components/common/Button';
import { BookingSummary } from '../../components/booking/BookingSummary';
import { colors, typography, spacing } from '../../theme';

const EVENT_TYPES = ['GENDER_REVEAL','WEDDING','BIRTHDAY','CORPORATE','GRADUATION','ENGAGEMENT','BABY_SHOWER','OTHER'];

export function BookingCartScreen({ navigation }: any) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { selectedVendors, selectedDate } = useSelector((s: RootState) => s.booking);
  const [eventType, setEventType] = useState('BIRTHDAY');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!selectedDate || selectedVendors.length === 0) return;
    setLoading(true);
    try {
      const result: any = await bookingService.createBooking({
        eventDate: selectedDate,
        eventType,
        items: selectedVendors.map((v) => ({
          vendorId: v.vendorId,
          category: v.category,
          agreedPrice: v.agreedPrice,
        })),
      });

      dispatch(setActiveBooking(result.bookingId));
      socketService.connect();
      socketService.joinBooking(result.bookingId);

      navigation.navigate('ConfirmationTracking', { bookingId: result.bookingId });
    } catch (e: any) {
      Alert.alert(t('common.error'), e.message ?? t('errors.serverError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>{t('booking.yourBooking')}</Text>
        <Text style={styles.date}>{selectedDate}</Text>

        <View style={styles.pickerContainer}>
          <Text style={styles.label}>Event Type</Text>
          <Picker selectedValue={eventType} onValueChange={setEventType} style={styles.picker}>
            {EVENT_TYPES.map((et) => (
              <Picker.Item key={et} label={t(`eventTypes.${et}`)} value={et} />
            ))}
          </Picker>
        </View>

        <BookingSummary vendors={selectedVendors} />

        <View style={styles.cancellationBox}>
          <Text style={styles.cancellationTitle}>{t('payment.cancellationPolicy')}</Text>
          <Text style={styles.cancellationText}>{t('payment.fullRefund')}</Text>
          <Text style={styles.cancellationText}>{t('payment.halfRefund')}</Text>
          <Text style={styles.cancellationText}>{t('payment.noRefund')}</Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title={loading ? t('booking.submitting') : t('booking.submitRequest')}
          onPress={handleSubmit}
          loading={loading}
          disabled={selectedVendors.length === 0}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: 100 },
  title: { ...typography.h1, color: colors.navy, marginBottom: spacing.xs },
  date: { ...typography.body, color: colors.primary, fontWeight: '600', marginBottom: spacing.lg },
  label: { ...typography.bodySmall, color: colors.darkGray, fontWeight: '600', marginBottom: 4 },
  pickerContainer: { marginBottom: spacing.lg },
  picker: { backgroundColor: colors.white },
  cancellationBox: {
    backgroundColor: colors.lightGray, borderRadius: 12,
    padding: spacing.md, marginTop: spacing.lg,
  },
  cancellationTitle: { ...typography.body, color: colors.navy, fontWeight: '700', marginBottom: spacing.sm },
  cancellationText: { ...typography.bodySmall, color: colors.darkGray, marginBottom: 4 },
  footer: { padding: spacing.lg, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.border },
});
