import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppLanguagePage } from '@/features/settings/hooks/useAppLanguagePage';
import { PreferenceOptionCard } from '@/features/settings/ui/PreferenceOptionCard';
import type { AppSettings } from '@/infra/app-data/appDataTypes';
import { APP_LANGUAGE_NAMES, APP_LANGUAGE_OPTIONS } from '@/shared/constants/appLanguages';
import { getLocalizedFontFamilies } from '@/shared/constants/theme';
import { useAppSettingsQuery } from '@/shared/hooks/app-data/useAppSettingsQuery';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppBackHeader } from '@/shared/ui/AppBackHeader';
import { AppButton } from '@/shared/ui/AppButton';
import { AppDataErrorView } from '@/shared/ui/AppDataErrorView';
import { AppDataLoadingView } from '@/shared/ui/AppDataLoadingView';
import { AppInlineError } from '@/shared/ui/AppInlineError';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';
import { resolveAppLocale } from '@/shared/utils/i18n';

import { styles } from './AppLanguagePage.styles';

export default function AppLanguagePage() {
  const settingsQuery = useAppSettingsQuery();
  if (settingsQuery.error)
    return (
      <AppDataErrorView
        languagePreference={settingsQuery.data?.languagePreference}
        onRetry={settingsQuery.reload}
        variant="screen"
      />
    );
  if (!settingsQuery.data) return <AppDataLoadingView variant="screen" />;
  return <AppLanguageEditorPage settings={settingsQuery.data} />;
}

function AppLanguageEditorPage({ settings }: { settings: AppSettings }) {
  const { fonts, systemLanguageCode, t } = useAppTranslation(settings.languagePreference);
  const editor = useAppLanguagePage(settings.onboardingCompleted, systemLanguageCode);
  const systemLanguage = APP_LANGUAGE_NAMES[resolveAppLocale(systemLanguageCode)];

  return (
    <SafeAreaView edges={['top', 'right', 'bottom', 'left']} style={styles.safeArea}>
      <AppBackHeader
        accessibilityLabel={t('targetWeight.back')}
        fonts={fonts}
        onBackPress={editor.handleBackPress}
        testID="app-language.back"
        title={t('appLanguage.title')}
      />
      <ScrollView
        alwaysBounceVertical={false}
        bounces={false}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="never"
        overScrollMode="never"
        showsVerticalScrollIndicator={false}
      >
        <ScriptAwareText fonts={fonts} style={styles.description}>
          {t('appLanguage.description')}
        </ScriptAwareText>
        <View accessibilityRole="radiogroup" style={styles.options}>
          {APP_LANGUAGE_OPTIONS.map((preference) => (
            <PreferenceOptionCard
              description={
                preference === 'system'
                  ? t('appLanguage.systemCurrent', { language: systemLanguage })
                  : undefined
              }
              disabled={editor.isSaving}
              fonts={preference === 'system' ? fonts : getLocalizedFontFamilies(preference)}
              highlightSelectedLabel={false}
              key={preference}
              label={
                preference === 'system' ? t('appLanguage.system') : APP_LANGUAGE_NAMES[preference]
              }
              labelWeight={settings.languagePreference === preference ? 'medium' : 'regular'}
              onPress={() => void editor.selectLanguage(preference)}
              selected={settings.languagePreference === preference}
              testID={`app-language.option.${preference}`}
            />
          ))}
        </View>
        <ScriptAwareText accessibilityLiveRegion="polite" fonts={fonts} style={styles.note}>
          {t(editor.isSaving ? 'appLanguage.saving' : 'appLanguage.appliesImmediately')}
        </ScriptAwareText>
        {editor.saveError ? (
          <AppInlineError
            fonts={fonts}
            message={t('common.saveFailed')}
            testID="app-language.save-error"
          />
        ) : null}
        {editor.reminderError ? (
          <View style={styles.options}>
            <AppInlineError
              fonts={fonts}
              message={t('appLanguage.reminderUpdateFailed')}
              testID="app-language.reminder-error"
            />
            <AppButton
              fonts={fonts}
              label={t('common.retry')}
              onPress={() => void editor.selectLanguage(settings.languagePreference)}
              testID="app-language.retry"
            />
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
