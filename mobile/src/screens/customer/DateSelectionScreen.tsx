import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Calendar } from 'react-native-calendars';
import { useDispatch } from 'react-redux';
import { setSelectedDate } from '../../store/slices/booking.slice';
import { Button } from '../../components/common/Button';
import { colors, typography, spacing } from '../../theme';

export function DateSelectionScreen({ navigation }: any) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const [selected, setSelected] = useState('');
  const today = new Date().toISOString().split('T')[0];

  const handleConfirm = () => {
    if (!selected) return;
    dispatch(setSelectedDate(selected));
    navigation.navigate('VendorList');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>{t('booking.selectDate')}</Text>
        <Text style={styles.hint}>{t('booking.dateHint')}</Text>

        <Calendar
          onDayPress={(day: any) => setSelected(day.dateString)}
          markedDates={{
            [selected]: { selected: true, selectedColor: colors.primary },
          }}
          minDate={today}
          theme={{
            todayTextColor: colors.primary,
            arrowColor: colors.primary,
            selectedDayBackgroundColor: colors.primary,
            textDayFontWeight: '500',
            textMonthFontWeight: '700',
            calendarBackground: colors.white,
          }}
          style={styles.calendar}
        />

        <Button
          title={selected ? t('booking.browseVendors') : t('booking.selectDate')}
          onPress={handleConfirm}
          disabled={!selected}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  title: { ...typography.h1, color: colors.navy, marginBottom: spacing.xs },
  hint: { ...typography.bodySmall, color: colors.gray, marginBottom: spacing.lg },
  calendar: { borderRadius: 16, marginBottom: spacing.xl, elevation: 2 },
});
