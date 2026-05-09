import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TextInput, TouchableOpacity, Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation';
import { Button } from '../../components/common/Button';
import { authService } from '../../services/auth.service';
import { setAuth } from '../../store/slices/auth.slice';
import { colors, typography, spacing, borderRadius } from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'OTP'>;

export function OTPScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { phone, role } = route.params;
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const timer = setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (code.length === 6) handleVerify();
  }, [code]);

  const handleVerify = async () => {
    if (code.length !== 6) return;
    setLoading(true);
    try {
      const result: any = await authService.verifyOtp(phone, code);
      dispatch(
        setAuth({
          userId: result.user.id,
          phone: result.user.phone,
          role: result.user.role,
          accessToken: result.accessToken,
          hasProfile: result.user.hasProfile,
        }),
      );
    } catch (e: any) {
      Alert.alert(t('common.error'), e.message ?? t('errors.serverError'));
      setCode('');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    await authService.requestOtp(phone, role);
    setCountdown(60);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>{t('auth.otpTitle')}</Text>
        <Text style={styles.subtitle}>{t('auth.otpSubtitle', { phone })}</Text>

        <TextInput
          ref={inputRef}
          value={code}
          onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, 6))}
          keyboardType="number-pad"
          maxLength={6}
          style={styles.hiddenInput}
        />

        <TouchableOpacity onPress={() => inputRef.current?.focus()} style={styles.otpRow}>
          {Array.from({ length: 6 }).map((_, i) => (
            <View
              key={i}
              style={[styles.otpBox, code[i] !== undefined && styles.otpBoxFilled]}
            >
              <Text style={styles.otpDigit}>{code[i] ?? ''}</Text>
            </View>
          ))}
        </TouchableOpacity>

        <Button
          title={t('auth.verify')}
          onPress={handleVerify}
          loading={loading}
          disabled={code.length < 6}
        />

        <TouchableOpacity onPress={handleResend} disabled={countdown > 0} style={styles.resend}>
          <Text style={[styles.resendText, countdown > 0 && styles.resendDisabled]}>
            {countdown > 0 ? t('auth.resendIn', { seconds: countdown }) : t('auth.resendCode')}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.xxl, alignItems: 'center' },
  title: { ...typography.h1, color: colors.navy, marginBottom: spacing.sm, textAlign: 'center' },
  subtitle: { ...typography.body, color: colors.gray, textAlign: 'center', marginBottom: spacing.xl },
  hiddenInput: { position: 'absolute', opacity: 0 },
  otpRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.xl },
  otpBox: {
    width: 48, height: 56, borderRadius: borderRadius.md,
    borderWidth: 1.5, borderColor: colors.border,
    backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center',
  },
  otpBoxFilled: { borderColor: colors.primary, backgroundColor: colors.primary + '08' },
  otpDigit: { ...typography.h2, color: colors.navy },
  resend: { marginTop: spacing.lg },
  resendText: { ...typography.body, color: colors.primary, textDecorationLine: 'underline' },
  resendDisabled: { color: colors.gray, textDecorationLine: 'none' },
});
