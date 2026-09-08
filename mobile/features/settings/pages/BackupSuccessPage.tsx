import { ScrollView, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import BackupMark from '@/assets/settings/backup-preview-mark.svg';
import { useBackupSuccessController } from '@/features/settings/hooks/useBackupSuccessController';
import { useBackupSuccessMotion } from '@/features/settings/hooks/useBackupSuccessMotion';
import { BackupProgressStep } from '@/features/settings/ui/BackupProgressStep';
import { SettingsEditorHeader } from '@/features/settings/ui/SettingsEditorHeader';
import { AppText } from '@/shared/ui/AppText';
import { PrimaryButton } from '@/shared/ui/PrimaryButton';
import { styles } from './BackupSuccessPage.styles';

export default function BackupSuccessPage() {
  const controller = useBackupSuccessController();

  const { language, copy, active } = controller;
  const text = copy.backupCreation.success;

  const successStyle = useBackupSuccessMotion(active);

  if (controller.flow.state.phase !== 'saved') {
    return null;
  }

  return (
    <SafeAreaView edges={['bottom']} style={styles.screen} testID="backup-success-page">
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
            <Animated.View style={[styles.card, successStyle]}>
              <BackupMark width={52} height={52} accessible={false} />

              <View style={styles.statementSlot}>
                <AppText language={language} weight="bold" style={styles.statement}>
                  {text.statement}
                </AppText>
              </View>

              <View style={styles.captionSlot}>
                <AppText language={language} style={styles.caption}>
                  {text.caption}
                </AppText>
              </View>
            </Animated.View>

            <View style={styles.headingSlot}>
              <AppText language={language} weight="bold" style={styles.heading}>
                {text.howTitle}
              </AppText>
            </View>

            <View style={styles.steps}>
              {text.steps.map((step, index) => (
                <BackupProgressStep
                  key={step.label}
                  language={language}
                  index={String(index + 1).padStart(2, '0')}
                  label={step.label}
                  messages={{
                    pending: step.detail,
                    processing: step.detail,
                    complete: step.detail,
                  }}
                  status="complete"
                  active={active}
                />
              ))}
            </View>

            <View style={styles.noteSlot}>
              <AppText language={language} style={styles.note}>
                {text.reminder}
              </AppText>
            </View>
          </View>
        </View>

        <PrimaryButton
          language={language}
          label={text.home}
          disabled={!active}
          onPress={controller.home}
          testID="backup-success-home"
        />
      </ScrollView>
    </SafeAreaView>
  );
}
