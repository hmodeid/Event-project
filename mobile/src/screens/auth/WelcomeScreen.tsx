import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, Image } from 'react-native';
import { useTranslation } from 'react-i18next';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation';
import { Button } from '../../components/common/Button';
import { LanguageToggle } from '../../components/common/LanguageToggle';
import { colors, typography, spacing } from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

export function WelcomeScreen({ navigation }: Props) {
  const { t } = useTranslation();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.header}>
          <LanguageToggle />
        </View>

        <View style={styles.hero}>
          <View style={styles.logoPlaceholder}>
            <Text style={styles.logoText}>✦ Eventful</Text>
          </View>
          <Text style={styles.title}>{t('auth.welcome')}</Text>
          <Text style={styles.subtitle}>{t('auth.welcomeSubtitle')}</Text>
        </View>

        <View style={styles.actions}>
          <Button
            title={t('auth.customer')}
            onPress={() => navigation.navigate('Login', { role: 'CUSTOMER' })}
            variant="primary"
          />
          <View style={{ height: spacing.md }} />
          <Button
            title={t('auth.vendor')}
            onPress={() => navigation.navigate('Login', { role: 'VENDOR' })}
            variant="secondary"
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.navy },
  container: { flex: 1, paddingHorizontal: spacing.lg, justifyContent: 'space-between' },
  header: { paddingTop: spacing.md, alignItems: 'flex-end' },
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logoPlaceholder: { marginBottom: spacing.xl },
  logoText: { ...typography.h1, color: colors.primary, fontSize: 32 },
  title: { ...typography.h1, color: colors.white, textAlign: 'center', marginBottom: spacing.sm },
  subtitle: { ...typography.body, color: colors.gray, textAlign: 'center' },
  actions: { paddingBottom: spacing.xxl },
});
