import React from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, FlatList,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius, shadows } from '../../theme';
import { SERVICE_CATEGORIES } from '@eventful/shared';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';

export function HomeScreen({ navigation }: any) {
  const { t } = useTranslation();
  const { userId } = useSelector((s: RootState) => s.auth);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.heroContainer}>
          <Text style={styles.heroTitle}>{t('home.startPlanning')}</Text>
          <Text style={styles.heroSubtitle}>{t('home.chooseDate')}</Text>
          <TouchableOpacity
            style={styles.ctaButton}
            onPress={() => navigation.navigate('DateSelection')}
            activeOpacity={0.85}
          >
            <Ionicons name="calendar" size={20} color={colors.white} />
            <Text style={styles.ctaText}>{t('booking.selectDate')}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('home.categories')}</Text>
          <FlatList
            data={SERVICE_CATEGORIES}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.key}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.categoryCard}
                onPress={() => navigation.navigate('DateSelection')}
              >
                <Text style={styles.categoryIcon}>{item.icon}</Text>
                <Text style={styles.categoryLabel}>{t(`categories.${item.key}`)}</Text>
              </TouchableOpacity>
            )}
            contentContainerStyle={{ paddingHorizontal: spacing.lg }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  heroContainer: {
    backgroundColor: colors.navy,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxl,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  heroTitle: { ...typography.h1, color: colors.white, marginBottom: spacing.xs },
  heroSubtitle: { ...typography.body, color: colors.gray, marginBottom: spacing.lg },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    alignSelf: 'flex-start',
  },
  ctaText: { ...typography.button, color: colors.white },
  section: { paddingTop: spacing.xl },
  sectionTitle: {
    ...typography.h2, color: colors.navy,
    paddingHorizontal: spacing.lg, marginBottom: spacing.md,
  },
  categoryCard: {
    width: 88, alignItems: 'center', marginRight: spacing.md,
    backgroundColor: colors.white, borderRadius: borderRadius.lg,
    paddingVertical: spacing.md, paddingHorizontal: spacing.sm, ...shadows.sm,
  },
  categoryIcon: { fontSize: 28, marginBottom: spacing.xs },
  categoryLabel: { ...typography.caption, color: colors.navy, fontWeight: '600', textAlign: 'center' },
});
