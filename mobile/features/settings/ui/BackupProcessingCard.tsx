import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import BackupMark from '@/assets/settings/backup-preview-mark.svg';
import { useBackupProgressMotion } from '@/features/settings/hooks/useBackupProgressMotion';
import {
  type BackupMockProgress,
  backupCreationSteps,
} from '@/features/settings/model/backupCreationPreview';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './BackupProcessingCard.styles';

type Props = Readonly<{
  language: AppLanguage;
  title: string;
  progress: BackupMockProgress;
  progressLabel: string;
}>;

export function BackupProcessingCard({ language, title, progress, progressLabel }: Props) {
  const progressStyle = useBackupProgressMotion(progress);

  return (
    <View style={styles.card}>
      <BackupMark width={64} height={64} accessible={false} />

      <View style={styles.titleSlot}>
        <AppText language={language} weight="bold" style={styles.title}>
          {title}
        </AppText>
      </View>

      <View
        style={styles.track}
        accessibilityRole="progressbar"
        accessibilityLabel={progressLabel}
        accessibilityValue={{
          min: 0,
          max: backupCreationSteps.length,
          now: progress.completedSteps,
        }}
        testID="backup-creation-progress"
      >
        <View style={styles.trackBackground} />

        <Animated.View style={[styles.fill, progressStyle]} />
      </View>
    </View>
  );
}
