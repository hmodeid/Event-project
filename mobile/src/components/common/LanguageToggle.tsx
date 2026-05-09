import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, I18nManager } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { RootState } from '../../store';
import { setLanguage } from '../../store/slices/auth.slice';
import { changeLanguage } from '../../i18n';
import { colors, borderRadius, typography } from '../../theme';

export function LanguageToggle() {
  const dispatch = useDispatch();
  const { i18n } = useTranslation();
  const currentLang = i18n.language;

  const toggle = () => {
    const next = currentLang === 'ar' ? 'en' : 'ar';
    changeLanguage(next);
    dispatch(setLanguage(next));
  };

  return (
    <TouchableOpacity onPress={toggle} style={styles.container}>
      <Text style={[styles.option, currentLang === 'ar' && styles.active]}>AR</Text>
      <Text style={styles.separator}>|</Text>
      <Text style={[styles.option, currentLang === 'en' && styles.active]}>EN</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.lightGray,
    borderRadius: borderRadius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  option: { ...typography.caption, color: colors.gray, fontWeight: '600' },
  active: { color: colors.primary },
  separator: { ...typography.caption, color: colors.border, marginHorizontal: 4 },
});
