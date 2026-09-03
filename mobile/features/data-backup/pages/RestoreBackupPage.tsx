import { Stack, useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { BackHandler, Image, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import BackupRestoreIcon from '@/assets/icons/backup-restore.svg';
import ChevronRightBrandIcon from '@/assets/icons/chevron-right-brand.svg';
import type { BackupErrorCode } from '@/features/data-backup/backupImageModule';
import { useRestoreBackupPage } from '@/features/data-backup/hooks/useRestoreBackupPage';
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

import { styles } from './RestoreBackupPage.styles';

function getOperationErrorKey(errorCode: BackupErrorCode | null): TranslationKey | null {
  switch (errorCode) {
    case 'authentication-failed':
      return 'restoreBackup.wrongOrDamaged';
    case 'invalid-backup':
      return 'restoreBackup.invalidImage';
    case 'read-failed':
      return 'restoreBackup.readFailed';
    case 'restore-failed':
      return 'restoreBackup.restoreFailed';
    case 'unsupported-platform':
      return 'backupCommon.unsupported';
    case null:
      return null;
    default:
      return 'backupCommon.genericError';
  }
}

export default function RestoreBackupPage() {
  const router = useRouter();
  const settingsQuery = useAppSettingsQuery();
  const { fonts, locale, systemLanguageCode, t } = useAppTranslation(
    settingsQuery.data?.languagePreference,
  );
  const page = useRestoreBackupPage(systemLanguageCode);
  const handleBackPress = useCallback(() => {
    if (!page.isRestoring) {
      router.back();
    }
  }, [page.isRestoring, router]);
  useFocusEffect(
    useCallback(() => {
      if (!page.isRestoring) {
        return undefined;
      }

      const subscription = BackHandler.addEventListener('hardwareBackPress', () => true);
      return () => subscription.remove();
    }, [page.isRestoring]),
  );
  const passphraseError = page.hasSubmitted
    ? page.passphraseValidation === 'empty'
      ? t('backupCommon.passphraseRequired')
      : page.passphraseValidation === 'too-short'
        ? t('backupCommon.passphraseTooShort')
        : page.passphraseValidation === 'too-long'
          ? t('backupCommon.passphraseTooLong')
          : null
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
    <>
      <Stack.Screen options={{ gestureEnabled: !page.isRestoring }} />
      <SafeAreaView edges={['top', 'right', 'left']} style={styles.safeArea}>
        <AppBackHeader
          accessibilityLabel={t('restoreBackup.back')}
          disabled={page.isRestoring}
          fonts={fonts}
          onBackPress={handleBackPress}
          testID="restore-backup.back"
          title={t('restoreBackup.title')}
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
            <View style={styles.introCard}>
              <View style={styles.introIcon}>
                <BackupRestoreIcon aria-hidden height={24} width={24} />
              </View>
              <View style={styles.introCopy}>
                <ScriptAwareText fonts={fonts} style={styles.introTitle} weight="bold">
                  {t('restoreBackup.introTitle')}
                </ScriptAwareText>
                <ScriptAwareText fonts={fonts} style={styles.introBody}>
                  {t('restoreBackup.introBody')}
                </ScriptAwareText>
              </View>
            </View>

            {page.selectedImage ? (
              <View style={styles.selectionCard}>
                <Image
                  accessibilityLabel={t('restoreBackup.selectedTitle')}
                  resizeMode="contain"
                  source={{ uri: page.selectedImage.uri }}
                  style={styles.previewImage}
                  testID="restore-backup.preview"
                />
                <View style={styles.selectionCopy}>
                  <ScriptAwareText fonts={fonts} style={styles.selectionTitle} weight="medium">
                    {t('restoreBackup.selectedTitle')}
                  </ScriptAwareText>
                  <ScriptAwareText fonts={fonts} numberOfLines={1} style={styles.selectionMeta}>
                    {page.selectedImage.fileName ?? 'PNG'}
                  </ScriptAwareText>
                  <ScriptAwareText fonts={fonts} style={styles.selectionMeta}>
                    {`${page.selectedImage.width} × ${page.selectedImage.height} PNG`}
                  </ScriptAwareText>
                  {!page.verifiedBackup && !page.restoreResult ? (
                    <Pressable
                      accessibilityLabel={t('restoreBackup.selectAnother')}
                      accessibilityRole="button"
                      disabled={page.isSelecting || page.isVerifying}
                      hitSlop={6}
                      onPress={() => void page.selectImage()}
                      style={({ pressed }) => [
                        styles.selectionAction,
                        pressed && styles.selectionActionPressed,
                      ]}
                      testID="restore-backup.select"
                    >
                      <ScriptAwareText
                        fonts={fonts}
                        style={styles.selectionActionLabel}
                        weight="medium"
                      >
                        {t('restoreBackup.selectAnother')}
                      </ScriptAwareText>
                      <ChevronRightBrandIcon aria-hidden height={9} width={5} />
                    </Pressable>
                  ) : null}
                </View>
              </View>
            ) : null}

            {page.selectedImage && !page.verifiedBackup && !page.restoreResult ? (
              <View style={styles.formSection}>
                <BackupPassphraseField
                  errorMessage={passphraseError}
                  fonts={fonts}
                  hideLabel={t('backupCommon.hidePassphrase')}
                  label={t('restoreBackup.passphraseLabel')}
                  onChangeText={page.setPassphrase}
                  placeholder={t('backupCommon.passphrasePlaceholder')}
                  showLabel={t('backupCommon.showPassphrase')}
                  testID="restore-backup.passphrase"
                  value={page.passphrase}
                />
              </View>
            ) : null}

            {operationErrorKey ? (
              <View accessibilityRole="alert" style={styles.errorCard}>
                <ScriptAwareText fonts={fonts} style={styles.errorText}>
                  {t(operationErrorKey)}
                </ScriptAwareText>
              </View>
            ) : null}

            {page.verifiedBackup ? (
              <View style={styles.verifiedSection}>
                <BackupSummaryCard
                  fonts={fonts}
                  locale={locale}
                  summary={page.verifiedBackup.summary}
                  t={t}
                  title={t('restoreBackup.summaryTitle')}
                />
                <View style={styles.warningCard}>
                  <View style={styles.warningBadge}>
                    <ScriptAwareText fonts={fonts} style={styles.warningBadgeText} weight="bold">
                      !
                    </ScriptAwareText>
                  </View>
                  <View style={styles.warningCopy}>
                    <ScriptAwareText fonts={fonts} style={styles.warningTitle} weight="bold">
                      {t('restoreBackup.replaceTitle')}
                    </ScriptAwareText>
                    <ScriptAwareText fonts={fonts} style={styles.warningBody}>
                      {t('restoreBackup.replaceBody')}
                    </ScriptAwareText>
                  </View>
                </View>
              </View>
            ) : null}

            {page.restoreResult ? (
              <View accessibilityRole="alert" style={styles.successCard}>
                <View style={styles.successBadge}>
                  <ScriptAwareText fonts={fonts} style={styles.successBadgeText} weight="bold">
                    ✓
                  </ScriptAwareText>
                </View>
                <ScriptAwareText fonts={fonts} style={styles.successTitle} weight="bold">
                  {t('restoreBackup.successTitle')}
                </ScriptAwareText>
                <ScriptAwareText fonts={fonts} style={styles.successBody}>
                  {t(
                    page.restoreResult.reminderReconciliationFailed
                      ? 'restoreBackup.reminderWarning'
                      : 'restoreBackup.successBody',
                  )}
                </ScriptAwareText>
              </View>
            ) : null}
          </KeyboardAwareFormScrollView>

          {!page.restoreResult ? (
            <KeyboardStickyFooter>
              <View style={styles.footer}>
                {!page.selectedImage ? (
                  <AppButton
                    disabled={page.isSelecting || page.isRestoring || page.isVerifying}
                    fonts={fonts}
                    label={t(page.isSelecting ? 'restoreBackup.selecting' : 'restoreBackup.select')}
                    onPress={() => void page.selectImage()}
                    testID="restore-backup.select"
                  />
                ) : page.verifiedBackup ? (
                  <AppButton
                    disabled={page.isRestoring}
                    fonts={fonts}
                    label={t(
                      page.isRestoring ? 'restoreBackup.restoring' : 'restoreBackup.restore',
                    )}
                    onPress={() => void page.restoreBackup()}
                    testID="restore-backup.restore"
                    tone="danger"
                  />
                ) : (
                  <AppButton
                    disabled={!page.canVerify}
                    fonts={fonts}
                    label={t(page.isVerifying ? 'restoreBackup.verifying' : 'restoreBackup.verify')}
                    onPress={() => void page.verifyBackup()}
                    testID="restore-backup.verify"
                  />
                )}
              </View>
            </KeyboardStickyFooter>
          ) : null}
        </View>
      </SafeAreaView>
    </>
  );
}
