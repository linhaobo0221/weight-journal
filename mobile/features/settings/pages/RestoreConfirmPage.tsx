import { View } from 'react-native';
import { useRestoreConfirmController } from '@/features/settings/hooks/useRestoreConfirmController';
import { RestoreNotice } from '@/features/settings/ui/RestoreNotice';
import { RestoreScreen } from '@/features/settings/ui/RestoreScreen';
import { RestoreSummaryCard } from '@/features/settings/ui/RestoreSummaryCard';
import { RestoreTextAction } from '@/features/settings/ui/RestoreTextAction';
import { PrimaryButton } from '@/shared/ui/PrimaryButton';
import { formatWeight } from '@/shared/utils/weight';
import { styles } from './RestoreConfirmPage.styles';

export default function RestoreConfirmPage() {
  const controller = useRestoreConfirmController();

  const { language, copy, active, flow } = controller;
  const text = copy.restoreBackup;
  const summary = controller.summary;

  if (!summary) {
    return null;
  }

  const goal =
    summary.goalWeightGrams === null
      ? text.runtime.unset
      : `${formatWeight(summary.goalWeightGrams, summary.weightUnit)} ${copy.unit.symbols[summary.weightUnit]}`;

  return (
    <RestoreScreen
      language={language}
      title={text.confirm.title}
      subtitle={text.confirm.subtitle}
      backLabel={copy.common.back}
      disabled={!active}
      onBack={controller.back}
      testID="restore-confirm-page"
      footer={
        <View style={styles.footer}>
          <PrimaryButton
            language={language}
            label={text.confirm.restore}
            disabled={!active || flow.state.phase !== 'verified'}
            onPress={controller.restore}
            testID="restore-confirm-overwrite"
          />

          <RestoreTextAction
            language={language}
            label={text.confirm.cancel}
            onPress={controller.selectAgain}
            disabled={!active}
            cancel
          />
        </View>
      }
    >
      <RestoreSummaryCard language={language} summary={summary} copy={text} />

      <RestoreNotice
        language={language}
        title={text.confirm.warningTitle}
        message={text.confirm.warning.replace('{goal}', goal)}
        variant="confirmation"
      />

      <RestoreTextAction
        language={language}
        label={text.confirm.backup}
        onPress={controller.backupCurrent}
        disabled={!active}
      />
    </RestoreScreen>
  );
}
