import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBackupPreviewController } from '@/features/settings/hooks/useBackupPreviewController';
import { BackupErrorNotice } from '@/features/settings/ui/BackupErrorNotice';
import { BackupImageRenderer } from '@/features/settings/ui/BackupImageRenderer';
import { BackupInfoRow } from '@/features/settings/ui/BackupInfoRow';
import { BackupOriginalImageNotice } from '@/features/settings/ui/BackupOriginalImageNotice';
import { BackupPreviewCard } from '@/features/settings/ui/BackupPreviewCard';
import { SettingsEditorHeader } from '@/features/settings/ui/SettingsEditorHeader';
import { AppText } from '@/shared/ui/AppText';
import { PrimaryButton } from '@/shared/ui/PrimaryButton';
import { styles } from './BackupPreviewPage.styles';

export default function BackupPreviewPage() {
  const controller = useBackupPreviewController();

  const { language, copy, active, busy, renderer } = controller;
  const text = copy.backupCreation.preview;
  const errors = copy.backupCreation.errors;
  const { summary, failure } = controller.flow.state;

  const permissionError = failure === 'permission';

  return (
    <SafeAreaView edges={['bottom']} style={styles.screen} testID="backup-preview-page">
      {renderer.request && (
        <BackupImageRenderer
          request={renderer.request}
          language={language}
          copy={text}
          onReady={renderer.ready}
          onError={renderer.failed}
        />
      )}

      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="never"
        alwaysBounceVertical={false}
      >
        <View>
          <SettingsEditorHeader
            language={language}
            title={text.title}
            subtitle={text.subtitle}
            backLabel={copy.common.back}
            disabled={!active || busy}
            onBack={controller.back}
          />

          <View style={styles.body}>
            {summary && <BackupPreviewCard language={language} copy={text} summary={summary} />}

            <View style={styles.info}>
              <BackupInfoRow
                language={language}
                label={text.formatLabel}
                value={text.formatValue}
              />

              <BackupInfoRow
                language={language}
                label={text.restoreLabel}
                value={text.restoreValue}
              />
            </View>

            <BackupOriginalImageNotice
              language={language}
              title={text.warningTitle}
              message={text.warningMessage}
            />

            <View style={styles.noteSlot}>
              <AppText language={language} style={styles.note}>
                {text.localNote}
              </AppText>
            </View>

            <BackupErrorNotice
              language={language}
              active={active && !busy}
              title={failure ? errors.saveTitle : null}
              message={controller.settingsOpenFailed ? errors.settings : errors[failure ?? 'save']}
              action={permissionError ? errors.openSettings : errors.retry}
              onAction={permissionError ? controller.openSettings : controller.saveImage}
            />
          </View>
        </View>

        <PrimaryButton
          language={language}
          label={busy ? text.saving : text.save}
          disabled={!active || busy || !summary || controller.flow.state.phase !== 'ready'}
          onPress={controller.saveImage}
          testID="backup-preview-save"
        />
      </ScrollView>
    </SafeAreaView>
  );
}
