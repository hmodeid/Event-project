import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import { useTranslation } from 'react-i18next';
import { api } from '../../services/api';
import { colors, typography, spacing } from '../../theme';

export function PaymentScreen({ route, navigation }: any) {
  const { t } = useTranslation();
  const { bookingId } = route.params;
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.post(`/payments/${bookingId}/initiate`)
      .then((result: any) => setCheckoutUrl(result.checkoutUrl))
      .catch(() => Alert.alert(t('common.error'), t('payment.paymentFailed')))
      .finally(() => setLoading(false));
  }, [bookingId]);

  const handleNavigationChange = (event: any) => {
    const url: string = event.url;
    if (url.includes('/callback') || url.includes('payment_status=paid')) {
      navigation.navigate('HomeTab');
      Alert.alert(t('payment.paymentSuccess'), t('payment.bookingConfirmed'));
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.loadingText}>{t('common.loading')}</Text>
      </SafeAreaView>
    );
  }

  if (!checkoutUrl) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.errorText}>{t('payment.paymentFailed')}</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <Text style={styles.title}>{t('payment.title')}</Text>
      <WebView
        source={{ uri: checkoutUrl }}
        onNavigationStateChange={handleNavigationChange}
        style={styles.webview}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  title: { ...typography.h2, color: colors.navy, padding: spacing.lg },
  webview: { flex: 1 },
  loadingText: { ...typography.body, color: colors.gray, textAlign: 'center', marginTop: 100 },
  errorText: { ...typography.body, color: colors.error, textAlign: 'center', marginTop: 100 },
});
