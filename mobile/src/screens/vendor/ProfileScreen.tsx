import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { vendorService } from '../../services/vendor.service';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { colors, typography, spacing } from '../../theme';

export function ProfileScreen() {
  const { t } = useTranslation();
  const [profile, setProfile] = useState<any>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<any>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    vendorService.getMyProfile().then((data: any) => {
      setProfile(data);
      setForm(data);
    });
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      const updated = await vendorService.updateProfile(form);
      setProfile(updated);
      setEditing(false);
    } catch {
      Alert.alert(t('common.error'), t('errors.serverError'));
    } finally {
      setLoading(false);
    }
  };

  if (!profile) return null;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>{t('vendor.profile')}</Text>
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>{profile.status}</Text>
        </View>

        {editing ? (
          <>
            <Input
              label={t('vendor.businessName')}
              value={form.businessName}
              onChangeText={(v) => setForm((p: any) => ({ ...p, businessName: v }))}
            />
            <Input
              label={`${t('vendor.businessName')} (AR)`}
              value={form.businessNameAr}
              onChangeText={(v) => setForm((p: any) => ({ ...p, businessNameAr: v }))}
            />
            <Input
              label={t('vendor.description')}
              value={form.description}
              onChangeText={(v) => setForm((p: any) => ({ ...p, description: v }))}
              multiline
              numberOfLines={3}
            />
            <Input
              label={t('vendor.serviceArea')}
              value={form.serviceArea}
              onChangeText={(v) => setForm((p: any) => ({ ...p, serviceArea: v }))}
            />
            <Button title={t('common.save')} onPress={handleSave} loading={loading} />
            <View style={{ height: spacing.sm }} />
            <Button title={t('common.cancel')} onPress={() => setEditing(false)} variant="secondary" />
          </>
        ) : (
          <>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>{t('vendor.businessName')}</Text>
              <Text style={styles.fieldValue}>{profile.businessName}</Text>
            </View>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>{t('vendor.category')}</Text>
              <Text style={styles.fieldValue}>{t(`categories.${profile.category}`)}</Text>
            </View>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>{t('vendor.basePrice')}</Text>
              <Text style={styles.fieldValue}>SAR {Number(profile.basePrice).toLocaleString()}</Text>
            </View>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>{t('vendor.serviceArea')}</Text>
              <Text style={styles.fieldValue}>{profile.serviceArea}</Text>
            </View>
            <Button title={t('common.edit')} onPress={() => setEditing(true)} variant="secondary" />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg },
  title: { ...typography.h1, color: colors.navy, marginBottom: spacing.sm },
  statusBadge: {
    backgroundColor: colors.success + '20', borderRadius: 20,
    paddingHorizontal: spacing.md, paddingVertical: 4,
    alignSelf: 'flex-start', marginBottom: spacing.lg,
  },
  statusText: { ...typography.caption, color: colors.success, fontWeight: '700' },
  field: { marginBottom: spacing.md },
  fieldLabel: { ...typography.caption, color: colors.gray, fontWeight: '600', marginBottom: 2 },
  fieldValue: { ...typography.body, color: colors.navy },
});
