import { View } from 'react-native';

import { GoalWeightChip } from '@/features/target-weight/ui/GoalWeightChip';
import { CompletedWeightLog } from '@/features/today/ui/CompletedWeightLog';
import { DailyRecordProgress } from '@/features/today/ui/DailyRecordProgress';
import { TomorrowInsightCard } from '@/features/today/ui/TomorrowInsightCard';
import { WeightComparisonSummary } from '@/features/today/ui/WeightComparisonSummary';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './TodayCompletedOverview.styles';

type TodayCompletedOverviewProps = {
  comparisonNote: string;
  comparisonNoteWeight: 'regular' | 'medium';
  dateLabel: string;
  editLabel: string;
  eveningRecordLabel: string;
  eveningWeight: string;
  fonts: LocalizedFontFamilies;
  goalLabel: string;
  goalValue: string;
  headline: string;
  morningRecordLabel: string;
  morningWeight: string;
  overnightFormula: string;
  overnightLabel: string;
  overnightValue: string;
  onEveningRecordPress: () => void;
  onGoalPress: () => void;
  onMorningRecordPress: () => void;
  onTomorrowRecommendationPress: () => void;
  progressLabel: string;
  sameDayFormula: string;
  sameDayLabel: string;
  sameDayValue: string;
  tomorrowAction: string;
  tomorrowCaption: string;
  tomorrowTitle: string;
};

export function TodayCompletedOverview({
  comparisonNote,
  comparisonNoteWeight,
  dateLabel,
  editLabel,
  eveningRecordLabel,
  eveningWeight,
  fonts,
  goalLabel,
  goalValue,
  headline,
  morningRecordLabel,
  morningWeight,
  overnightFormula,
  overnightLabel,
  overnightValue,
  onEveningRecordPress,
  onGoalPress,
  onMorningRecordPress,
  onTomorrowRecommendationPress,
  progressLabel,
  sameDayFormula,
  sameDayLabel,
  sameDayValue,
  tomorrowAction,
  tomorrowCaption,
  tomorrowTitle,
}: TodayCompletedOverviewProps) {
  return (
    <View>
      <View style={styles.contextRow}>
        <ScriptAwareText fonts={fonts} style={styles.date}>
          {dateLabel}
        </ScriptAwareText>
        <GoalWeightChip fonts={fonts} label={goalLabel} onPress={onGoalPress} value={goalValue} />
      </View>

      <View style={styles.body}>
        <ScriptAwareText fonts={fonts} style={styles.headline} weight="bold">
          {headline}
        </ScriptAwareText>

        <DailyRecordProgress
          completedCount={2}
          fonts={fonts}
          label={progressLabel}
          testID="today.record-progress"
        />

        <WeightComparisonSummary
          allowNoteWrap
          fonts={fonts}
          note={comparisonNote}
          noteWeight={comparisonNoteWeight}
          overnightFormula={overnightFormula}
          overnightLabel={overnightLabel}
          overnightValue={overnightValue}
          sameDayFormula={sameDayFormula}
          sameDayLabel={sameDayLabel}
          sameDayValue={sameDayValue}
        />

        <CompletedWeightLog
          editLabel={editLabel}
          eveningLabel={eveningRecordLabel}
          eveningWeight={eveningWeight}
          fonts={fonts}
          morningLabel={morningRecordLabel}
          morningWeight={morningWeight}
          onEveningPress={onEveningRecordPress}
          onMorningPress={onMorningRecordPress}
        />

        <TomorrowInsightCard
          action={tomorrowAction}
          caption={tomorrowCaption}
          fonts={fonts}
          onPress={onTomorrowRecommendationPress}
          title={tomorrowTitle}
        />
      </View>
    </View>
  );
}
