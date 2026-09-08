import { View } from 'react-native';
import { useRestoreProcessingController } from '@/features/settings/hooks/useRestoreProcessingController';
import { getBackupStepStatus } from '@/features/settings/model/backupCreationPreview';
import { restoreSteps } from '@/features/settings/model/restoreBackup';
import { BackupErrorNotice } from '@/features/settings/ui/BackupErrorNotice';
import { BackupProcessingCard } from '@/features/settings/ui/BackupProcessingCard';
import { BackupProgressStep } from '@/features/settings/ui/BackupProgressStep';
import { RestoreNotice } from '@/features/settings/ui/RestoreNotice';
import { RestoreScreen } from '@/features/settings/ui/RestoreScreen';
import { styles } from './RestoreProcessingPage.styles';

export default function RestoreProcessingPage() {
  const controller = useRestoreProcessingController();

  const { language, copy, active, flow } = controller;
  const text = copy.restoreBackup;
  const { state } = flow;
  const failed = state.phase === 'failed';

  const refreshFailed = state.failure === 'refresh';

  return (
    <RestoreScreen
      language={language}
      title={text.processing.title}
      subtitle={text.processing.subtitle}
      backLabel={copy.common.back}
      disabled={!active || controller.locked}
      onBack={controller.back}
      testID="restore-processing-page"
    >
      <BackupProcessingCard
        language={language}
        title={text.processing.heroTitle}
        progress={state}
        progressLabel={text.processing.subtitle}
      />

      <View style={styles.steps}>
        {restoreSteps.map((step, index) => (
          <BackupProgressStep
            key={step}
            language={language}
            index={String(index + 1).padStart(2, '0')}
            label={text.processing.steps[step].label}
            messages={{
              ...text.processing.steps[step],

              complete:
                step === 'records' && state.completedSteps < 3
                  ? text.runtime.recordPrepared
                  : text.processing.complete,

              processing: failed ? text.runtime.stopped : text.processing.steps[step].processing,
            }}
            status={getBackupStepStatus({ stepIndex: index, completedSteps: state.completedSteps })}
            active={active}
            failed={failed}
            processingTone="muted"
          />
        ))}
      </View>

      <RestoreNotice
        language={language}
        title={text.processing.waitTitle}
        message={text.processing.waitMessage}
        variant="waiting"
      />

      <BackupErrorNotice
        language={language}
        active={active}
        title={failed ? text.runtime.errorTitle : null}
        message={refreshFailed ? text.runtime.refresh : text.runtime.write}
        action={refreshFailed ? text.runtime.retry : text.runtime.backToConfirm}
        onAction={controller.retry}
      />
    </RestoreScreen>
  );
}
