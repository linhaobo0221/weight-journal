import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Animated, Image, View } from 'react-native';
import { KeyboardController } from 'react-native-keyboard-controller';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppIcon from '@/assets/brand/app-icon.svg';
import type { BackupErrorCode } from '@/features/data-backup/backupImageModule';
import { useBackupPreviewTransition } from '@/features/data-backup/hooks/useBackupPreviewTransition';
import { useExportBackupPage } from '@/features/data-backup/hooks/useExportBackupPage';
import { BackupPassphraseField } from '@/features/data-backup/ui/BackupPassphraseField';
import { BackupSummaryCard } from '@/features/data-backup/ui/BackupSummaryCard';
import type { TranslationKey } from '@/shared/constants/translations';
import { useAppSettingsQuery } from '@/shared/hooks/app-data/useAppSettingsQuery';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppBackHeader } from '@/shared/ui/AppBackHeader';
import { AppButton } from '@/shared/ui/AppButton';
import { AppDataErrorView } from '@/shared/ui/AppDataErrorView';
import { AppDataLoadingView } from '@/shared/ui/AppDataLoadingView';
import KeyboardAwareFormScrollView from '@/shared/ui/KeyboardAwareFormScrollView';
import KeyboardStickyFooter from '@/shared/ui/KeyboardStickyFooter';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './ExportBackupPage.styles';

function getOperationErrorKey(errorCode: BackupErrorCode | null): TranslationKey | null {
  switch (errorCode) {
    case 'backup-too-large':
      return 'exportBackup.backupTooLarge';
    case 'permission-denied':
      return 'exportBackup.permissionDenied';
    case 'unsupported-platform':
      return 'backupCommon.unsupported';
    case 'write-failed':
      return 'exportBackup.writeFailed';
    case null:
      return null;
    default:
      return 'backupCommon.genericError';
  }
}

export default function ExportBackupPage() {
  const router = useRouter();
  const settingsQuery = useAppSettingsQuery();
  const { fonts, locale, t } = useAppTranslation(settingsQuery.data?.languagePreference);
  const page = useExportBackupPage(locale);
  const wasGenerateEnabledRef = useRef(false);
  const previewAnimatedStyle = useBackupPreviewTransition(Boolean(page.generatedBackup));

  useEffect(() => {
    if (page.canGenerate && !wasGenerateEnabledRef.current) {
      void KeyboardController.dismiss();
    }

    wasGenerateEnabledRef.current = page.canGenerate;
  }, [page.canGenerate]);

  const passphraseError = page.hasSubmitted
    ? page.passphraseValidation === 'empty'
      ? t('backupCommon.passphraseRequired')
      : page.passphraseValidation === 'too-short'
        ? t('backupCommon.passphraseTooShort')
        : page.passphraseValidation === 'too-long'
          ? t('backupCommon.passphraseTooLong')
          : null
    : null;
  const confirmationError =
    page.hasSubmitted && !passphraseError && !page.confirmationMatches
      ? t('backupCommon.passphraseMismatch')
      : null;
  const operationErrorKey = getOperationErrorKey(page.errorCode);

  if (settingsQuery.error)
    return (
      <AppDataErrorView
        languagePreference={settingsQuery.data?.languagePreference}
        onRetry={settingsQuery.reload}
        variant="screen"
      />
    );
  if (!settingsQuery.data) return <AppDataLoadingView variant="screen" />;

  return (
    <SafeAreaView edges={['top', 'right', 'left']} style={styles.safeArea}>
      <AppBackHeader
        accessibilityLabel={t('exportBackup.back')}
        fonts={fonts}
        onBackPress={() => router.back()}
        testID="export-backup.back"
        title={t('exportBackup.title')}
      />
      <View style={styles.keyboardLayout}>
        <KeyboardAwareFormScrollView
          alwaysBounceVertical={false}
          bounces={false}
          contentContainerStyle={styles.content}
          contentInsetAdjustmentBehavior="never"
          overScrollMode="never"
          style={styles.scrollView}
        >
          {page.generatedBackup ? (
            <Animated.View style={[styles.previewSection, previewAnimatedStyle]}>
              <Image
                accessibilityLabel={t('exportBackup.previewTitle')}
                resizeMode="contain"
                source={{ uri: page.generatedBackup.fileUri }}
                style={styles.previewImage}
                testID="export-backup.preview"
              />
              <BackupSummaryCard
                fonts={fonts}
                locale={locale}
                summary={page.generatedBackup.summary}
                t={t}
                title={t('exportBackup.previewTitle')}
              />
              <ScriptAwareText fonts={fonts} style={styles.previewHint}>
                {t('exportBackup.previewHint')}
              </ScriptAwareText>
            </Animated.View>
          ) : (
            <>
              <View style={styles.introCard}>
                <View style={styles.introIcon}>
                  <AppIcon aria-hidden height={48} width={48} />
                </View>
                <ScriptAwareText fonts={fonts} style={styles.introBody}>
                  {t('exportBackup.introBody')}
                </ScriptAwareText>
              </View>

              <View style={styles.formSection}>
                <BackupPassphraseField
                  errorMessage={passphraseError}
                  fonts={fonts}
                  hideLabel={t('backupCommon.hidePassphrase')}
                  label={t('exportBackup.passphraseLabel')}
                  onChangeText={page.setPassphrase}
                  placeholder={t('backupCommon.passphrasePlaceholder')}
                  showLabel={t('backupCommon.showPassphrase')}
                  testID="export-backup.passphrase"
                  value={page.passphrase}
                />
                <BackupPassphraseField
                  errorMessage={confirmationError}
                  fonts={fonts}
                  hideLabel={t('backupCommon.hidePassphrase')}
                  label={t('exportBackup.confirmPassphraseLabel')}
                  onChangeText={page.setConfirmation}
                  placeholder={t('backupCommon.passphrasePlaceholder')}
                  showLabel={t('backupCommon.showPassphrase')}
                  testID="export-backup.confirmation"
                  value={page.confirmation}
                />
                <ScriptAwareText fonts={fonts} style={styles.hint}>
                  {t('exportBackup.passphraseHint')}
                </ScriptAwareText>
              </View>

              <ScriptAwareText fonts={fonts} style={styles.sectionTitle} weight="bold">
                {t('exportBackup.rulesTitle')}
              </ScriptAwareText>
              <View style={styles.rulesCard}>
                <View style={styles.ruleRow}>
                  <View style={[styles.ruleBadge, styles.allowedBadge]}>
                    <ScriptAwareText fonts={fonts} style={styles.allowedBadgeText} weight="bold">
                      ✓
                    </ScriptAwareText>
                  </View>
                  <View style={styles.ruleCopy}>
                    <ScriptAwareText fonts={fonts} style={styles.ruleTitle} weight="medium">
                      {t('exportBackup.allowedTitle')}
                    </ScriptAwareText>
                    <ScriptAwareText fonts={fonts} style={styles.ruleBody}>
                      {t('exportBackup.allowedBody')}
                    </ScriptAwareText>
                  </View>
                </View>
                <View style={styles.ruleDivider} />
                <View style={styles.ruleRow}>
                  <View style={[styles.ruleBadge, styles.forbiddenBadge]}>
                    <ScriptAwareText fonts={fonts} style={styles.forbiddenBadgeText} weight="bold">
                      !
                    </ScriptAwareText>
                  </View>
                  <View style={styles.ruleCopy}>
                    <ScriptAwareText fonts={fonts} style={styles.ruleTitle} weight="medium">
                      {t('exportBackup.forbiddenTitle')}
                    </ScriptAwareText>
                    <ScriptAwareText fonts={fonts} style={styles.ruleBody}>
                      {t('exportBackup.forbiddenBody')}
                    </ScriptAwareText>
                  </View>
                </View>
              </View>
            </>
          )}

          {operationErrorKey ? (
            <View accessibilityRole="alert" style={styles.errorCard}>
              <ScriptAwareText fonts={fonts} style={styles.errorText}>
                {t(operationErrorKey)}
              </ScriptAwareText>
            </View>
          ) : null}

          {page.isSaved ? (
            <View accessibilityRole="alert" style={styles.successCard}>
              <ScriptAwareText fonts={fonts} style={styles.successText} weight="medium">
                {t('exportBackup.saved')}
              </ScriptAwareText>
            </View>
          ) : null}
        </KeyboardAwareFormScrollView>

        <KeyboardStickyFooter>
          <Animated.View
            style={[styles.footer, page.generatedBackup ? previewAnimatedStyle : undefined]}
          >
            {page.generatedBackup ? (
              <AppButton
                disabled={page.isSaving}
                fonts={fonts}
                label={t(page.isSaving ? 'exportBackup.saving' : 'exportBackup.save')}
                onPress={() => void page.saveBackup()}
                testID="export-backup.save"
              />
            ) : (
              <AppButton
                disabled={!page.canGenerate}
                fonts={fonts}
                label={t(page.isGenerating ? 'exportBackup.generating' : 'exportBackup.generate')}
                onPress={() => void page.generateBackup()}
                testID="export-backup.generate"
              />
            )}
          </Animated.View>
        </KeyboardStickyFooter>
      </View>
    </SafeAreaView>
  );
}
