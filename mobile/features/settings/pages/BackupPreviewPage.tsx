import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBackupPageController } from '@/features/settings/hooks/useBackupPageController';
import { BackupInfoRow } from '@/features/settings/ui/BackupInfoRow';
import { BackupOriginalImageNotice } from '@/features/settings/ui/BackupOriginalImageNotice';
import { BackupPreviewCard } from '@/features/settings/ui/BackupPreviewCard';
import { SettingsEditorHeader } from '@/features/settings/ui/SettingsEditorHeader';
import { AppText } from '@/shared/ui/AppText';
import { PrimaryButton } from '@/shared/ui/PrimaryButton';
import { styles } from './BackupPreviewPage.styles';

export default function BackupPreviewPage() {
  const controller = useBackupPageController();

  const { language, copy, active } = controller;
  const text = copy.backupCreation.preview;

  return (
    <SafeAreaView edges={['bottom']} style={styles.screen} testID="backup-preview-page">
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
            disabled={!active}
            onBack={controller.back}
          />

          <View style={styles.body}>
            <BackupPreviewCard language={language} copy={text} />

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
                {`${text.localNote}\n${copy.backupCreation.mockNotice}`}
              </AppText>
            </View>
          </View>
        </View>

        <PrimaryButton
          language={language}
          label={text.save}
          disabled={!active}
          onPress={controller.explainMockSave}
          accessibilityHint={copy.backupCreation.mockSaveMessage}
          testID="backup-preview-save"
        />
      </ScrollView>
    </SafeAreaView>
  );
}
