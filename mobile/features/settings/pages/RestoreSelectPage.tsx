import { View } from 'react-native';
import { useRestoreSelectController } from '@/features/settings/hooks/useRestoreSelectController';
import { BackupErrorNotice } from '@/features/settings/ui/BackupErrorNotice';
import { RestoreHero } from '@/features/settings/ui/RestoreHero';
import { RestoreNotice } from '@/features/settings/ui/RestoreNotice';
import { RestoreScreen } from '@/features/settings/ui/RestoreScreen';
import { RestoreTextAction } from '@/features/settings/ui/RestoreTextAction';
import { AppText } from '@/shared/ui/AppText';
import { PrimaryButton } from '@/shared/ui/PrimaryButton';
import { styles } from './RestoreSelectPage.styles';

export default function RestoreSelectPage() {
  const controller = useRestoreSelectController();

  const { language, copy, active, busy, flow } = controller;
  const text = copy.restoreBackup;

  return (
    <RestoreScreen
      language={language}
      title={text.title}
      subtitle={text.select.subtitle}
      backLabel={copy.common.back}
      disabled={!active || busy}
      onBack={controller.back}
      testID="restore-select-page"
      footer={
        <PrimaryButton
          language={language}
          label={busy ? text.runtime.selecting : text.select.choose}
          disabled={!active || busy}
          onPress={controller.choose}
          testID="restore-select-image"
        />
      }
    >
      <RestoreHero
        language={language}
        title={text.select.heroTitle}
        caption={text.select.heroCaption}
      />

      <RestoreNotice
        language={language}
        title={text.select.warningTitle}
        message={text.select.warning}
        variant="selection"
      />

      <RestoreTextAction
        language={language}
        label={text.select.backup}
        onPress={controller.backupCurrent}
        disabled={!active || busy}
      />

      <View style={styles.noteSlot}>
        <AppText language={language} style={styles.note}>
          {text.select.original}
        </AppText>
      </View>

      <BackupErrorNotice
        language={language}
        active={active}
        title={flow.state.failure === 'read' ? text.runtime.errorTitle : null}
        message={text.runtime.read}
        action={copy.common.retry}
        onAction={controller.choose}
      />
    </RestoreScreen>
  );
}
