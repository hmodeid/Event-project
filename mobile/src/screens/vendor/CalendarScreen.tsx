import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { useTranslation } from 'react-i18next';
import { vendorService } from '../../services/vendor.service';
import { Button } from '../../components/common/Button';
import { colors, typography, spacing } from '../../theme';

export function CalendarScreen() {
  const { t } = useTranslation();
  const [blockedDates, setBlockedDates] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    vendorService.getBlockedDates().then((data: any) => setBlockedDates(data));
  }, []);

  const markedDates = blockedDates.reduce<Record<string, any>>((acc, date) => {
    acc[date] = { marked: true, dotColor: colors.error, disabled: true, disableTouchEvent: false };
    return acc;
  }, {});

  if (selected) {
    markedDates[selected] = {
      selected: true,
      selectedColor: blockedDates.includes(selected) ? colors.error : colors.primary,
    };
  }

  const handleToggleDate = async () => {
    if (!selected) return;
    setLoading(true);
    try {
      if (blockedDates.includes(selected)) {
        await vendorService.unblockDates([selected]);
        setBlockedDates((prev) => prev.filter((d) => d !== selected));
        Alert.alert('', `${selected} unblocked`);
      } else {
        await vendorService.blockDates([selected]);
        setBlockedDates((prev) => [...prev, selected]);
        Alert.alert('', `${selected} blocked`);
      }
      setSelected(null);
    } catch {
      Alert.alert(t('common.error'), t('errors.serverError'));
    } finally {
      setLoading(false);
    }
  };

  const isBlocked = selected ? blockedDates.includes(selected) : false;

  return (
    <SafeAreaView style={styles.safe}>
      <Text style={styles.title}>{t('vendor.calendar')}</Text>
      <Text style={styles.hint}>Tap a date to block/unblock your availability</Text>

      <Calendar
        markedDates={markedDates}
        onDayPress={(day: any) => setSelected(day.dateString)}
        minDate={new Date().toISOString().split('T')[0]}
        theme={{
          todayTextColor: colors.primary,
          arrowColor: colors.primary,
          selectedDayBackgroundColor: colors.primary,
        }}
        style={styles.calendar}
      />

      {selected && (
        <View style={styles.actions}>
          <Text style={styles.selectedDate}>{selected}</Text>
          <Button
            title={isBlocked ? t('vendor.unblockDate') : t('vendor.blockDate')}
            onPress={handleToggleDate}
            loading={loading}
            variant={isBlocked ? 'secondary' : 'danger'}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  title: { ...typography.h1, color: colors.navy, padding: spacing.lg, paddingBottom: 4 },
  hint: { ...typography.bodySmall, color: colors.gray, paddingHorizontal: spacing.lg, marginBottom: spacing.sm },
  calendar: { margin: spacing.lg, borderRadius: 16 },
  actions: { paddingHorizontal: spacing.lg },
  selectedDate: { ...typography.h3, color: colors.navy, marginBottom: spacing.sm },
});
