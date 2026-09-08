import { useEffect } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBackupMockProgress } from '@/features/settings/hooks/useBackupMockProgress';
import { useBackupPageController } from '@/features/settings/hooks/useBackupPageController';
import {
  backupCreationSteps,
  backupPreviewSample,
  getBackupStepStatus,
} from '@/features/settings/model/backupCreationPreview';
import { BackupProcessingCard } from '@/features/settings/ui/BackupProcessingCard';
import { BackupProgressStep } from '@/features/settings/ui/BackupProgressStep';
import { SettingsEditorHeader } from '@/features/settings/ui/SettingsEditorHeader';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './BackupCreatingPage.styles';

export default function BackupCreatingPage() {
  const controller = useBackupPageController();

  const { language, copy, active, openPreview } = controller;
  const text = copy.backupCreation;

  const { progress, cancel } = useBackupMockProgress(active);

  useEffect(() => {
    if (active && progress.completedSteps === backupCreationSteps.length) {
      openPreview();
    }
  }, [active, progress.completedSteps, openPreview]);

  return (
    <SafeAreaView edges={['bottom']} style={styles.screen} testID="backup-creating-page">
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="never"
        alwaysBounceVertical={false}
      >
        <SettingsEditorHeader
          language={language}
          title={text.title}
          subtitle={text.subtitle}
          backLabel={copy.common.back}
          disabled={!active}
          onBack={() => {
            cancel();
            controller.back();
          }}
        />

        <View style={styles.body}>
          <BackupProcessingCard
            language={language}
            title={text.processingTitle}
            progress={progress}
            progressLabel={text.subtitle}
          />

          <View style={styles.countSlot}>
            <AppText language={language} weight="medium" style={styles.count}>
              {text.recordCount.replace('{count}', String(backupPreviewSample.recordsCount))}
            </AppText>
          </View>

          <View style={styles.steps}>
            {backupCreationSteps.map((step, index) => (
              <BackupProgressStep
                key={step}
                language={language}
                index={String(index + 1).padStart(2, '0')}
                label={text.steps[step].label}
                messages={{ ...text.steps[step], complete: text.complete }}
                status={getBackupStepStatus({
                  stepIndex: index,
                  completedSteps: progress.completedSteps,
                })}
                active={active}
              />
            ))}
          </View>

          <View style={styles.noteSlot}>
            <AppText language={language} style={styles.note}>
              {`${text.waitNote}\n${text.mockNotice}`}
            </AppText>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
