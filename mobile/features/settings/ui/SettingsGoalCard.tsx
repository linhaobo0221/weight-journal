import { Pressable, View } from 'react-native';
import type { SettingsPresentation } from '@/features/settings/model/settingsPresentation';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { GoalProgressTrack } from './GoalProgressTrack';
import { styles } from './SettingsGoalCard.styles';

type Props = {
  language: AppLanguage;
  copy: Translations['settings'];
  goal: SettingsPresentation['goal'];
  unit: string;
  loading: boolean;
  onEdit: () => void;
  disabled: boolean;
};

/** 数字、单位和距离按真实字形基线排版；轨道仅绘制可由记录重建的百分比。 */
export function SettingsGoalCard({ language, copy, goal, unit, loading, onEdit, disabled }: Props) {
  return (
    <View style={styles.card} testID="settings-goal-card">
      <View style={styles.heading}>
        <View style={styles.labelSlot}>
          <AppText language={language} weight="medium" style={styles.label}>
            {copy.goalWeight}
          </AppText>
        </View>

        <Pressable
          disabled={disabled}
          onPress={onEdit}
          accessibilityRole="button"
          accessibilityLabel={`${copy.edit} ${copy.goalWeight}`}
          accessibilityState={{ disabled }}
          style={({ pressed }) => [styles.editSlot, pressed && styles.editPressed]}
          hitSlop={11}
          testID="settings-edit-goal"
        >
          <AppText language={language} style={styles.edit}>
            {copy.edit}
          </AppText>
        </Pressable>
      </View>

      <View style={styles.readoutRow}>
        <View style={styles.measurement}>
          <AppText language="en" style={styles.value}>
            {goal.value}
          </AppText>

          <AppText language={language} style={styles.unit}>
            {unit}
          </AppText>
        </View>

        <AppText language={language} style={styles.remaining}>
          {loading ? copy.loading : goal.remaining}
        </AppText>
      </View>

      <GoalProgressTrack
        percent={goal.percent}
        label={copy.goalWeight}
        loading={loading}
        variant="summary"
      />
    </View>
  );
}
