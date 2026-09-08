import { View } from 'react-native';
import type { SettingsGoalPresentation } from '@/features/settings/model/settingsGoalPresentation';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { GoalProgressTrack } from './GoalProgressTrack';
import { styles } from './SettingsGoalProgressCard.styles';

type Props = {
  readonly language: AppLanguage;
  readonly label: string;
  readonly presentation: SettingsGoalPresentation;
  readonly loading: boolean;
};

/** 当前和初始体重集中放在进度下方，避免与目标选择区重复展示。 */
export function SettingsGoalProgressCard({ language, label, presentation, loading }: Props) {
  return (
    <View style={styles.card} testID="settings-goal-progress">
      <View style={styles.heading}>
        <AppText language={language} style={styles.label}>
          {label}
        </AppText>

        <View style={styles.valueSlot}>
          <AppText language={language} style={styles.value}>
            {presentation.remaining}
          </AppText>
        </View>
      </View>

      <View style={styles.trackSlot}>
        <GoalProgressTrack
          percent={presentation.percent}
          label={label}
          loading={loading}
          variant="detail"
        />
      </View>

      <View style={styles.contextSlot}>
        <AppText language={language} style={styles.context} testID="settings-goal-context">
          {presentation.context}
        </AppText>
      </View>
    </View>
  );
}
