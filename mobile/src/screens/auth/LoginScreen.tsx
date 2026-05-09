import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { authService } from '../../services/auth.service';
import { colors, typography, spacing } from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export function LoginScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<'CUSTOMER' | 'VENDOR'>(route.params?.role ?? 'CUSTOMER');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendOtp = async () => {
    if (!phone.trim()) {
      setError(t('auth.invalidPhone'));
      return;
    }
    setError('');
    setLoading(true);
    try {
      await authService.requestOtp(phone, role);
      navigation.navigate('OTP', { phone, role });
    } catch (e: any) {
      Alert.alert(t('common.error'), e.message ?? t('errors.serverError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}
      >
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
          <Text style={styles.backText}>{'←'}</Text>
        </TouchableOpacity>

        <Text style={styles.title}>{t('auth.loginTitle')}</Text>

        <View style={styles.roleRow}>
          {(['CUSTOMER', 'VENDOR'] as const).map((r) => (
            <TouchableOpacity
              key={r}
              onPress={() => setRole(r)}
              style={[styles.roleBtn, role === r && styles.roleBtnActive]}
            >
              <Text style={[styles.roleBtnText, role === r && styles.roleBtnTextActive]}>
                {t(`auth.${r.toLowerCase()}`)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Input
          label={t('auth.phoneLabel')}
          value={phone}
          onChangeText={setPhone}
          placeholder={t('auth.phonePlaceholder')}
          keyboardType="phone-pad"
          error={error}
          autoFocus
        />

        <Button
          title={loading ? t('common.loading') : t('auth.sendOtp')}
          onPress={handleSendOtp}
          loading={loading}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  back: { marginBottom: spacing.xl },
  backText: { ...typography.h2, color: colors.navy },
  title: { ...typography.h1, color: colors.navy, marginBottom: spacing.xl },
  roleRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  roleBtn: {
    flex: 1, paddingVertical: 10, borderRadius: 10, borderWidth: 1.5,
    borderColor: colors.border, alignItems: 'center',
  },
  roleBtnActive: { borderColor: colors.primary, backgroundColor: colors.primary + '15' },
  roleBtnText: { ...typography.body, color: colors.gray, fontWeight: '600' },
  roleBtnTextActive: { color: colors.primary },
});
