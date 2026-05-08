import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  Switch,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useFocusEffect } from '@react-navigation/native';

import { Colors } from '../constants/colors';
import { UserProfile, OfflineCacheInfo, SupportedLanguage } from '../types';
import {
  saveProfile,
  loadProfile,
  saveApiKey,
  loadApiKey,
  listCachedWorkflows,
  deleteCachedWorkflow,
  clearAllWorkflowCache,
} from '../services/storageService';
import { initI18n, SUPPORTED_LANGUAGES } from '../services/i18nService';

const DEFAULT_PROFILE: UserProfile = {
  name: '',
  role: '',
  language: 'en',
  offlineModeEnabled: true,
};

export const ProfileScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [apiKey, setApiKey] = useState('');
  const [apiKeyVisible, setApiKeyVisible] = useState(false);
  const [cachedWorkflows, setCachedWorkflows] = useState<OfflineCacheInfo[]>([]);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    (async () => {
      const p = await loadProfile();
      if (p) setProfile(p);
      const k = await loadApiKey();
      setApiKey(k);
    })();
  }, []);

  useFocusEffect(
    useCallback(() => {
      listCachedWorkflows().then(setCachedWorkflows);
    }, []),
  );

  const updateProfile = (patch: Partial<UserProfile>) => {
    setProfile(prev => ({ ...prev, ...patch }));
  };

  const handleLanguageChange = (lang: SupportedLanguage) => {
    updateProfile({ language: lang });
    initI18n(lang);
    i18n.changeLanguage(lang);
  };

  const handleSave = async () => {
    await saveProfile(profile);
    await saveApiKey(apiKey);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2500);
  };

  const handleDeleteCache = (taskId: string, taskName: string) => {
    Alert.alert(
      t('profile.deleteCache'),
      `Remove "${taskName}" from offline cache?`,
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('profile.deleteCache'),
          style: 'destructive',
          onPress: async () => {
            await deleteCachedWorkflow(taskId);
            setCachedWorkflows(await listCachedWorkflows());
          },
        },
      ],
    );
  };

  const handleClearAll = () => {
    Alert.alert(
      t('profile.clearCache'),
      'This will remove all downloaded workflows.',
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('profile.clearCache'),
          style: 'destructive',
          onPress: async () => {
            await clearAllWorkflowCache();
            setCachedWorkflows([]);
            Alert.alert('', t('profile.cacheCleared'));
          },
        },
      ],
    );
  };

  const formatDate = (ts: number) =>
    new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{t('profile.title')}</Text>
          {savedBanner && (
            <View style={styles.savedBanner}>
              <Feather name="check-circle" size={14} color={Colors.success} />
              <Text style={styles.savedText}>{t('profile.profileSaved')}</Text>
            </View>
          )}
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Worker Info */}
          <Section title="Worker Info" icon="user">
            <FieldRow label={t('profile.workerName')}>
              <TextInput
                style={styles.textInput}
                value={profile.name}
                onChangeText={val => updateProfile({ name: val })}
                placeholder="Your name"
                placeholderTextColor={Colors.textTertiary}
                returnKeyType="next"
                autoCapitalize="words"
              />
            </FieldRow>
            <FieldRow label={t('profile.role')}>
              <TextInput
                style={styles.textInput}
                value={profile.role}
                onChangeText={val => updateProfile({ role: val })}
                placeholder="e.g. Tile Mason, Bricklayer"
                placeholderTextColor={Colors.textTertiary}
                returnKeyType="done"
                autoCapitalize="words"
              />
            </FieldRow>
          </Section>

          {/* Language */}
          <Section title={t('profile.language')} icon="globe">
            <View style={styles.langRow}>
              {SUPPORTED_LANGUAGES.map(lang => (
                <TouchableOpacity
                  key={lang.code}
                  style={[
                    styles.langBtn,
                    profile.language === lang.code && styles.langBtnActive,
                  ]}
                  onPress={() => handleLanguageChange(lang.code as SupportedLanguage)}
                  accessibilityRole="radio"
                  accessibilityLabel={lang.label}
                  accessibilityState={{ checked: profile.language === lang.code }}
                >
                  <Text
                    style={[
                      styles.langBtnText,
                      profile.language === lang.code && styles.langBtnTextActive,
                    ]}
                  >
                    {lang.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </Section>

          {/* API Key */}
          <Section title={t('profile.apiKey')} icon="key">
            <Text style={styles.fieldHint}>{t('profile.apiKeyDesc')}</Text>
            <View style={styles.apiKeyRow}>
              <TextInput
                style={[styles.textInput, { flex: 1 }]}
                value={apiKey}
                onChangeText={setApiKey}
                placeholder={t('profile.apiKeyPlaceholder')}
                placeholderTextColor={Colors.textTertiary}
                secureTextEntry={!apiKeyVisible}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="done"
              />
              <TouchableOpacity
                style={styles.eyeBtn}
                onPress={() => setApiKeyVisible(v => !v)}
                accessibilityLabel={apiKeyVisible ? 'Hide API key' : 'Show API key'}
              >
                <Feather
                  name={apiKeyVisible ? 'eye-off' : 'eye'}
                  size={18}
                  color={Colors.textSecondary}
                />
              </TouchableOpacity>
            </View>
          </Section>

          {/* Offline Mode */}
          <Section title={t('profile.offlineMode')} icon="wifi-off">
            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchLabel}>{t('profile.offlineMode')}</Text>
                <Text style={styles.switchDesc}>{t('profile.offlineModeDesc')}</Text>
              </View>
              <Switch
                value={profile.offlineModeEnabled}
                onValueChange={val => updateProfile({ offlineModeEnabled: val })}
                trackColor={{ false: Colors.borderStrong, true: Colors.primaryLight }}
                thumbColor={profile.offlineModeEnabled ? Colors.primary : Colors.textTertiary}
                accessibilityLabel="Toggle offline mode"
              />
            </View>
          </Section>

          {/* Cached Workflows */}
          <Section title={t('profile.cachedWorkflows')} icon="download">
            {cachedWorkflows.length === 0 ? (
              <Text style={styles.emptyCache}>{t('profile.noCachedItems')}</Text>
            ) : (
              <>
                {cachedWorkflows.map(item => (
                  <View key={item.taskId} style={styles.cacheItem}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.cacheItemName}>{item.taskName}</Text>
                      <Text style={styles.cacheItemMeta}>
                        {formatDate(item.cachedAt)} · {item.sizeKb} KB
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.deleteBtn}
                      onPress={() => handleDeleteCache(item.taskId, item.taskName)}
                      accessibilityRole="button"
                      accessibilityLabel={`Delete ${item.taskName} from cache`}
                    >
                      <Feather name="trash-2" size={16} color={Colors.danger} />
                    </TouchableOpacity>
                  </View>
                ))}
                <TouchableOpacity
                  style={styles.clearAllBtn}
                  onPress={handleClearAll}
                  accessibilityRole="button"
                >
                  <Feather name="trash" size={15} color={Colors.danger} />
                  <Text style={styles.clearAllText}>{t('profile.clearCache')}</Text>
                </TouchableOpacity>
              </>
            )}
          </Section>

          {/* App info */}
          <View style={styles.appInfo}>
            <Text style={styles.appInfoText}>MasonPro Field Guide · v1.0.0</Text>
          </View>

          {/* Save Button */}
          <TouchableOpacity
            style={styles.saveBtn}
            onPress={handleSave}
            accessibilityRole="button"
            accessibilityLabel={t('profile.saveProfile')}
          >
            <Feather name="check" size={18} color="#fff" />
            <Text style={styles.saveBtnText}>{t('profile.saveProfile')}</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

// ─── Sub-components ──────────────────────────────────────────────────────────

const Section: React.FC<{ title: string; icon: keyof typeof Feather.glyphMap; children: React.ReactNode }> = ({
  title, icon, children,
}) => (
  <View style={sectionStyles.container}>
    <View style={sectionStyles.header}>
      <Feather name={icon} size={14} color={Colors.primary} />
      <Text style={sectionStyles.title}>{title}</Text>
    </View>
    <View style={sectionStyles.body}>{children}</View>
  </View>
);

const FieldRow: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <View style={fieldStyles.row}>
    <Text style={fieldStyles.label}>{label}</Text>
    {children}
  </View>
);

const sectionStyles = StyleSheet.create({
  container: { marginBottom: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: Colors.surfaceAlt,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  title: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  body: { backgroundColor: Colors.surface },
});

const fieldStyles = StyleSheet.create({
  row: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  title: { fontSize: 22, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.3 },
  savedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.successLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  savedText: { fontSize: 12, color: Colors.success, fontWeight: '600' },
  scroll: { paddingBottom: 40 },
  textInput: {
    height: 42,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 15,
    color: Colors.textPrimary,
    backgroundColor: Colors.background,
  },
  fieldHint: {
    fontSize: 12,
    color: Colors.textTertiary,
    paddingHorizontal: 16,
    paddingTop: 10,
    marginBottom: 8,
  },
  apiKeyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  eyeBtn: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    backgroundColor: Colors.surfaceAlt,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 12,
  },
  switchLabel: { fontSize: 15, fontWeight: '600', color: Colors.textPrimary },
  switchDesc: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  langRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 10,
  },
  langBtn: {
    flex: 1,
    minHeight: 44,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
  langBtnActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  langBtnText: { fontSize: 15, fontWeight: '600', color: Colors.textSecondary },
  langBtnTextActive: { color: Colors.primaryDark },
  emptyCache: {
    fontSize: 14,
    color: Colors.textTertiary,
    padding: 16,
    textAlign: 'center',
  },
  cacheItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 12,
  },
  cacheItemName: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  cacheItemMeta: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  deleteBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: '#FEF2F2',
  },
  clearAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    margin: 16,
    borderWidth: 1,
    borderColor: Colors.danger,
    borderRadius: 8,
    minHeight: 44,
  },
  clearAllText: { fontSize: 14, color: Colors.danger, fontWeight: '600' },
  appInfo: { alignItems: 'center', paddingVertical: 16 },
  appInfoText: { fontSize: 12, color: Colors.textTertiary },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    marginHorizontal: 16,
    marginTop: 8,
    paddingVertical: 15,
    borderRadius: 12,
    minHeight: 52,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  saveBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});
