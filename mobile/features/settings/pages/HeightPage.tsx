import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useHeightPage } from '@/features/settings/hooks/useHeightPage';
import { HeightEditor } from '@/features/settings/ui/HeightEditor';
import type { AppSettings } from '@/infra/app-data/appDataTypes';
import { useAppSettingsQuery } from '@/shared/hooks/app-data/useAppSettingsQuery';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppBackHeader } from '@/shared/ui/AppBackHeader';
import { AppButton } from '@/shared/ui/AppButton';
import { AppDataErrorView } from '@/shared/ui/AppDataErrorView';
import { AppDataLoadingView } from '@/shared/ui/AppDataLoadingView';
import { AppInlineError } from '@/shared/ui/AppInlineError';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './HeightPage.styles';

export default function HeightPage() {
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
  return <HeightEditorPage settings={settingsQuery.data} />;
}

function HeightEditorPage({ settings }: { settings: AppSettings }) {
  const { fonts, t } = useAppTranslation(settings.languagePreference);
  const editor = useHeightPage(settings.heightCm, settings.onboardingCompleted);

  return (
    <SafeAreaView edges={['top', 'right', 'bottom', 'left']} style={styles.safeArea}>
      <AppBackHeader
        accessibilityLabel={t('targetWeight.back')}
        fonts={fonts}
        onBackPress={editor.handleBackPress}
        testID="height.back"
        title={t('height.title')}
      />
      <ScrollView
        alwaysBounceVertical={false}
        bounces={false}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="never"
        directionalLockEnabled
        overScrollMode="never"
        showsVerticalScrollIndicator={false}
        style={styles.scrollView}
      >
        <HeightEditor
          decimalLabel={t('targetWeight.decimalKey')}
          deleteLabel={t('targetWeight.deleteKey')}
          disabled={editor.isSaving}
          fonts={fonts}
          height={editor.displayValue}
          label={t('height.optional')}
          onDecimalPress={editor.handleDecimalPress}
          onDeletePress={editor.handleDeletePress}
          onDigitPress={editor.handleDigitPress}
          placeholder={t('height.placeholder')}
          privacy={t('height.privacy')}
          unsetLabel={t('targetWeight.unset')}
        />
      </ScrollView>
      <View style={styles.footer}>
        {editor.saveError ? (
          <AppInlineError
            fonts={fonts}
            message={t('common.saveFailed')}
            testID="height.save-error"
          />
        ) : null}
        <AppButton
          disabled={!editor.canSave || editor.isSaving}
          fonts={fonts}
          label={t(editor.isSaving ? 'height.saving' : 'height.save')}
          onPress={editor.handleSavePress}
          testID="height.save"
        />
        {editor.canClear ? (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: editor.isSaving }}
            disabled={editor.isSaving}
            onPress={editor.handleClearPress}
            style={({ pressed }) => [styles.clear, pressed && styles.pressed]}
            testID="height.clear"
          >
            <ScriptAwareText fonts={fonts} style={styles.clearLabel}>
              {t('height.clear')}
            </ScriptAwareText>
          </Pressable>
        ) : null}
      </View>
    </SafeAreaView>
  );
}
