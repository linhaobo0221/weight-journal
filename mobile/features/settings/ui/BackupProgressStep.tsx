import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useBackupStepMotion } from '@/features/settings/hooks/useBackupStepMotion';
import type { BackupStepStatus } from '@/features/settings/model/backupCreationPreview';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './BackupProgressStep.styles';

type Props = Readonly<{
  language: AppLanguage;
  index: string;
  label: string;
  messages: Readonly<Record<BackupStepStatus, string>>;
  status: BackupStepStatus;
  active: boolean;
  failed?: boolean;
  processingTone?: 'accent' | 'muted';
}>;

const statuses: readonly BackupStepStatus[] = ['pending', 'processing', 'complete'];

export function BackupProgressStep({
  language,
  index,
  label,
  messages,
  status,
  active,
  failed = false,
  processingTone = 'accent',
}: Props) {
  const opacityStyles = useBackupStepMotion(status, active);

  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`${index} ${label} ${messages[status]}`}
      accessibilityLiveRegion="polite"
      accessibilityState={{ busy: status === 'processing' && !failed }}
      testID={`backup-creation-step-${index}`}
    >
      <View style={styles.indexSlot}>
        <AppText language={language} weight="medium" style={styles.index}>
          {index}
        </AppText>
      </View>

      <View style={styles.content}>
        <View style={styles.labelSlot}>
          <AppText language={language} weight="medium" style={styles.label}>
            {label}
          </AppText>
        </View>

        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {statuses.map((item) => (
            <Animated.View
              key={item}
              style={[item === status ? styles.statusSlot : styles.outgoing, opacityStyles[item]]}
            >
              <AppText
                language={language}
                style={[
                  styles.status,
                  item === 'processing' && processingTone === 'accent' && styles.processing,
                ]}
              >
                {messages[item]}
              </AppText>
            </Animated.View>
          ))}
        </View>
      </View>
    </View>
  );
}
