import { View } from 'react-native';
import type { TodayPresentation } from '@/features/today/model/todayPresentation';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { TodayRhythmChart } from './TodayRhythmChart';
import { getGoalFillStyle, styles } from './TodaySummary.styles';

type Props = {
  language: AppLanguage;
  copy: Translations['today'];
  presentation: TodayPresentation;
};

/** Missing records remain missing in metrics, chart points and goal progress. */
export function TodaySummary({ language, copy, presentation }: Props) {
  const { goal, metrics, rhythm } = presentation;

  return (
    <View style={styles.summary}>
      <View style={styles.metrics}>
        {(['dailyDifference', 'overnightChange'] as const).map((key) => (
          <View key={key} style={styles.metric}>
            <View style={styles.metricLabelSlot}>
              <AppText language={language} weight="medium" style={styles.metricLabel}>
                {copy[key]}
              </AppText>
            </View>

            <View style={styles.metricValueSlot}>
              <AppText language={language} weight="medium" style={styles.metricValue}>
                {metrics[key]}
              </AppText>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.rhythm}>
        <View style={styles.rhythmHeading}>
          <View style={styles.rhythmTitleSlot}>
            <AppText
              language={language}
              weight="medium"
              numberOfLines={1}
              style={styles.rhythmTitle}
            >
              {copy.rhythm}
            </AppText>
          </View>

          <View style={styles.rhythmHintSlot}>
            <AppText language={language} numberOfLines={1} style={styles.rhythmHint}>
              {rhythm.hint}
            </AppText>
          </View>
        </View>

        <TodayRhythmChart language={language} rhythm={rhythm} />
      </View>

      <View style={styles.goal}>
        <View style={styles.goalHeading}>
          <View style={styles.goalLabelSlot}>
            <AppText
              language={language}
              style={styles.goalLabel}
            >{`${copy.goalWeight}  ${goal.label}`}</AppText>
          </View>

          <View style={styles.goalPercentSlot}>
            <AppText language="en" style={styles.goalPercent}>
              {goal.percent === null ? '—' : `${goal.percent}%`}
            </AppText>
          </View>
        </View>

        <View
          style={styles.goalTrack}
          accessibilityRole="progressbar"
          accessibilityValue={
            goal.percent === null ? { text: '—' } : { min: 0, max: 100, now: goal.percent }
          }
        >
          {goal.percent !== null && (
            <View style={[styles.goalFill, getGoalFillStyle(goal.percent)]} />
          )}
        </View>

        <View style={styles.goalDistanceSlot}>
          <AppText language={language} style={styles.goalDistance}>
            {copy.goalRemaining.replace('{value}', goal.remaining)}
          </AppText>
        </View>
      </View>
    </View>
  );
}
