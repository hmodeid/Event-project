import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { api } from '../../services/api';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { StarRating } from '../../components/vendor/StarRating';
import { colors, typography, spacing } from '../../theme';

const DIMENSIONS = ['overallRating', 'punctuality', 'quality', 'valueForMoney'] as const;

export function ReviewScreen({ route, navigation }: any) {
  const { t } = useTranslation();
  const { bookingItemId, vendorName } = route.params;
  const [ratings, setRatings] = useState<Record<string, number>>({
    overallRating: 0, punctuality: 0, quality: 0, valueForMoney: 0,
  });
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (ratings.overallRating === 0) {
      Alert.alert(t('common.error'), 'Please provide an overall rating');
      return;
    }
    setLoading(true);
    try {
      await api.post('/reviews', {
        bookingItemId,
        ratingOverall: ratings.overallRating,
        ratingPunctuality: ratings.punctuality || ratings.overallRating,
        ratingQuality: ratings.quality || ratings.overallRating,
        ratingValue: ratings.valueForMoney || ratings.overallRating,
        comment,
      });
      Alert.alert(t('review.reviewSubmitted'), '', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e: any) {
      Alert.alert(t('common.error'), e.message ?? t('errors.serverError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>{t('review.writeReview')}</Text>
        <Text style={styles.vendorName}>{vendorName}</Text>

        {DIMENSIONS.map((dim) => (
          <View key={dim} style={styles.dimensionRow}>
            <Text style={styles.dimensionLabel}>{t(`review.${dim}`)}</Text>
            <StarRating
              rating={ratings[dim]}
              interactive
              onRate={(r) => setRatings((prev) => ({ ...prev, [dim]: r }))}
              size={28}
            />
          </View>
        ))}

        <Input
          label={t('review.commentPlaceholder')}
          value={comment}
          onChangeText={setComment}
          multiline
          numberOfLines={4}
          style={{ height: 100, textAlignVertical: 'top' }}
        />

        <Button
          title={t('review.submitReview')}
          onPress={handleSubmit}
          loading={loading}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg },
  title: { ...typography.h1, color: colors.navy, marginBottom: spacing.xs },
  vendorName: { ...typography.body, color: colors.primary, fontWeight: '600', marginBottom: spacing.xl },
  dimensionRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: spacing.md,
  },
  dimensionLabel: { ...typography.body, color: colors.navy, fontWeight: '600' },
});
