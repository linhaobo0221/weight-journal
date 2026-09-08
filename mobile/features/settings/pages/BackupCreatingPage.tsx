import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBackupCreatingController } from '@/features/settings/hooks/useBackupCreatingController';
import {
  backupCreationSteps,
  getBackupStepStatus,
} from '@/features/settings/model/backupCreationPreview';
import { BackupErrorNotice } from '@/features/settings/ui/BackupErrorNotice';
import { BackupProcessingCard } from '@/features/settings/ui/BackupProcessingCard';
import { BackupProgressStep } from '@/features/settings/ui/BackupProgressStep';
import { SettingsEditorHeader } from '@/features/settings/ui/SettingsEditorHeader';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './BackupCreatingPage.styles';

export default function BackupCreatingPage() {
  const controller = useBackupCreatingController();

  const { language, copy, active } = controller;
  const text = copy.backupCreation;
  const progress = controller.flow.state;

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
          onBack={controller.back}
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
              {text.recordCount.replace(
                '{count}',
                progress.summary ? String(progress.summary.recordsCount) : '—',
              )}
            </AppText>
          </View>

          <View style={styles.steps}>
            {backupCreationSteps.map((step, index) => (
              <BackupProgressStep
                key={step}
                language={language}
                index={String(index + 1).padStart(2, '0')}
                label={text.steps[step].label}
                messages={{
                  ...text.steps[step],
                  complete: text.complete,
                  processing: progress.failure ? text.errors.stopped : text.steps[step].processing,
                }}
                status={getBackupStepStatus({
                  stepIndex: index,
                  completedSteps: progress.completedSteps,
                })}
                active={active}
                failed={progress.failure !== null}
              />
            ))}
          </View>

          <View style={styles.noteSlot}>
            <AppText language={language} style={styles.note}>
              {text.waitNote}
            </AppText>
          </View>

          <BackupErrorNotice
            language={language}
            active={active}
            title={progress.failure ? text.errors.createTitle : null}
            message={progress.failure ? text.errors[progress.failure] : ''}
            action={text.errors.restart}
            onAction={controller.restart}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
